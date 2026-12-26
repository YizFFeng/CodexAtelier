using System.Diagnostics;

// A single owner serializes all calls. A window can be hidden while the host is
// alive. Never release inherited handles merely because a document disappeared.
sealed class Companion : ApplicationContext
{
    readonly NotifyIcon tray;
    readonly ToolStripMenuItem state=new("正在校验客户端…"){Enabled=false};
    readonly ToolStripMenuItem pause=new("暂停美化"){Enabled=false};
    readonly ToolStripMenuItem cancel=new("取消等待");
    readonly DailyPipe pipe=new();
    bool cancelled,paused,stopping;
    TaskCompletionSource wake=new(TaskCreationOptions.RunContinuationsAsynchronously);
    readonly bool wait;
    readonly Mutex? previous;
    internal Companion(bool allowWait,Mutex? handoff)
    {
        previous=handoff;
        wait=allowWait;
        var menu=new ContextMenuStrip();
        menu.Items.AddRange(new ToolStripItem[]{state,new ToolStripSeparator(),pause,cancel});
        tray=new NotifyIcon {Icon=SystemIcons.Application,Text="Codex Atelier",ContextMenuStrip=menu,Visible=true};
        cancel.Click+=(_,_)=>{if(cancel.Enabled)cancelled=true;};
        pause.Click+=(_,_)=>{paused=!paused;pause.Text=paused?"继续美化":"暂停美化";wake.TrySetResult();};
        Application.Idle+=Begin;
    }
    void Status(string text,bool notify=false)
    {
        if(state.Text==text)return;
        state.Text=text;
        tray.Text="Codex Atelier 0.2 · "+text[..Math.Min(40,text.Length)];
        if(notify)tray.ShowBalloonTip(4000,"Codex Atelier",text,ToolTipIcon.Info);
    }
    static string Reason(Exception e)=>e is Gate?e.Message:"当前环境不可用，已保留原生外观";
    async void Begin(object? sender,EventArgs args)
    {
        Application.Idle-=Begin;
        try
        {
            if(Trust.Occupied())
            {
                if(!wait && MessageBox.Show("Codex 已在运行。保存工作后从菜单退出，Atelier 将启动一次带主题的 Codex。现在进入等待吗？",
                    "Codex Atelier",MessageBoxButtons.OKCancel,MessageBoxIcon.Information)!=DialogResult.OK)return;
                Status("等待你从 Codex 菜单完全退出，可在托盘取消",true);
                int idle=0;
                var elapsed=Stopwatch.StartNew();
                while(idle<3 && !cancelled){
                    await Task.Delay(1200);
                    idle=Trust.Occupied()?0:idle+1;
                    if(elapsed.Elapsed>TimeSpan.FromHours(2))return;
                }
            }
            if(cancelled)return;
            // Old releases hold this mutex until the host actually exits.
            // Take ownership on the same UI thread without blocking the tray.
            if(previous!=null){
                var timeout=Stopwatch.StartNew();
                while(!cancelled){
                    try { if(previous.WaitOne(0))break; }
                    catch(AbandonedMutexException){break;}
                    if(timeout.Elapsed>TimeSpan.FromSeconds(45))throw new Gate("旧版尚未退出，已取消启动");
                    await Task.Delay(500);
                }
            }
            if(cancelled)return;
            Status("校验签名与内置主题");
            var hashes=await Task.Run(()=>{Bundle.Check();return Trust.Audit();});
            if(cancelled)return;
            cancel.Enabled=false;cancel.Visible=false;
            Status("正在启动 Codex");
            await Task.Run(()=>pipe.Start(hashes));
            Gate.Check((await pipe.Call("Browser.getVersion",new{},null,16000)).GetProperty("protocolVersion").GetString()=="1.3","管道协议版本不兼容");
            await Run();
        }
        catch(Exception e)
        {
            if(pipe.Host==null)MessageBox.Show(Reason(e)+"\n可从原开始菜单打开官方客户端。","Codex Atelier",MessageBoxButtons.OK,MessageBoxIcon.Information);
            else Status(Reason(e),true);
        }
        finally
        {
            if(pipe.Host is { } host)
            {
                if(!host.HasExited)await host.WaitForExitAsync();
                try{pipe.Record("end",new{utc=DateTime.UtcNow,pipe.Samples});}catch(Exception){}
                host.Dispose();
            }
            pipe.Dispose();stopping=true;tray.Visible=false;tray.ContextMenuStrip?.Dispose();tray.Dispose();ExitThread();
        }
    }
    async Task Run()
    {
        var host=pipe.Host!;
        var ep=new Endpoint(pipe);
        var exit=host.WaitForExitAsync();
        Renderer? renderer=null;
        bool appliedPause=false,ever=false;
        int failures=0;
        while(!exit.IsCompleted)
        {
            try
            {
                if(renderer==null){
                    ep.CheckWindow();
                    var page=await ep.Discover();
                    renderer=new Renderer(ep,page);
                    await renderer.Connect();
                    await renderer.Install();
                    appliedPause=!paused;
                    if(!ever){
                        ever=true;
                        pipe.Record("ready",new {utc=DateTime.UtcNow,scenes=Bundle.Count,pipe.Samples});
                        GC.Collect(2,GCCollectionMode.Forced,true,true);
                    }
                }
                if(appliedPause!=paused){
                    await renderer.Pause(paused);appliedPause=paused;
                }
                Gate.Check(await renderer.Alive(),"页面重新加载");
                pause.Enabled=true;
                Status(paused?"已暂停，等待恢复":"已连接 · 在对话区右上角切换主题");
                failures=0;
            }
            catch(Exception e) when(e is Gate or InvalidOperationException or TimeoutException or IOException)
            {
                if(exit.IsCompleted)break;
                pause.Enabled=false;
                if(renderer!=null){
                    try{await renderer.DisposeAsync();}catch(Exception){}
                    renderer=null;
                }
                failures++;
                if(failures>=4) Status(Reason(e),failures==4);
            }
            int delay=failures switch {0=>4000,<5=>1000,<12=>3500,_=>15000};
            await Task.WhenAny(exit,Task.Delay(delay),wake.Task);
            if(wake.Task.IsCompleted)wake=new(TaskCreationOptions.RunContinuationsAsynchronously);
        }
    }
    protected override void ExitThreadCore()
    {
        if(stopping)base.ExitThreadCore();
    }
}
