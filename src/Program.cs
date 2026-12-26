using System.Text.Json;

static class Program
{
    static void Test()
    {
        Bundle.Check();
        DailyPipe.CheckEnvironment(_ => null);
        DailyPipe.CheckEnvironment(key => key == "CODEX_HOME" ? @"X:\自定义 目录\CodexHome" : null);
        foreach(var blocked in new[]{"CODEX_ELECTRON_USER_DATA_PATH","ELECTRON_RUN_AS_NODE","ELECTRON_EXTRA_LAUNCH_ARGS","NODE_OPTIONS"})
        {
            try { DailyPipe.CheckEnvironment(key => key == blocked || key == "CODEX_HOME" ? "test" : null); }
            catch(Gate e) when(e.Message.Contains(blocked, StringComparison.Ordinal)) { continue; }
            throw new Gate("启动环境检查失败 "+blocked);
        }
        Gate.Check(Bundle.Stage(0).Contains("image/webp") && Bundle.Stage(Bundle.Count-1).Contains("image/webp"),"插画载入失败");
        Gate.Check(Endpoint.LocalPage("app://-/index.html") && Endpoint.LocalPage("app://-/local/abc-1"),"入口测试失败");
        foreach(var url in new[]{"https://example.org/","app://example.org/","app://-/avatar-overlay","app://-/pet-overlay","app://-/../index.html","app://-/login","app://user@-/","app://-/index.html#x"})
            Gate.Check(!Endpoint.LocalPage(url),"错误接受未知页面");
        var item=new{type="page",url="app://-/index.html",targetId=new string('a',32)};
        _=Endpoint.Select(JsonSerializer.SerializeToElement(new[]{item}));
        bool rejected=false;
        try{Endpoint.Select(JsonSerializer.SerializeToElement(new[]{item,item}));}catch(Gate){rejected=true;}
        Gate.Check(rejected,"未拒绝多窗口");
        Gate.Check(DailyPipe.Flags(12,13).All(s=>!s.Contains("port")),"检测到端口开关");
    }
    [STAThread]
    public static int Main(string[] args)
    {
        try
        {
            if(args is ["--self-test"] or ["--verify"]){
                Test();Console.WriteLine("PASS: resources, palette, routes, unique window, pipe flags");
                if(args[0]=="--verify"){
                    Trust.Audit();
                    DailyPipe.CheckEnvironment();
                    Console.WriteLine("PASS: launch prerequisites. No client started.");
                }
                return 0;
            }
            if(args.Length!=0 && args is not ["--wait"])return 2;
            ApplicationConfiguration.Initialize();
            using var queue=new Mutex(true,@"Local\CodexAtelierQueue",out var available);
            if(!available){MessageBox.Show("新版伴随程序已在托盘运行。","Codex Atelier");return 0;}
            using var mutex=new Mutex(true,@"Local\CodexAtelierCompanion_v1",out var first);
            if(!first && args.Length==0){MessageBox.Show("请先从菜单退出旧版管理的 Codex，再打开新版。","Codex Atelier");return 0;}
            var consent=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"CodexAtelier","pipe-consent-v1.txt");
            if(!File.Exists(consent)){
                if(MessageBox.Show("启动前会备份启动方式，使用匿名调试管道启动官方 Codex。管道可控制该窗口，仅用于加载内置主题。不会更改原快捷方式或添加自启。\n\n运行时请保留托盘程序，退出 Codex 后它会自动退出。允许以后通过本入口这样启动吗？",
                    "Codex Atelier · 首次启动",MessageBoxButtons.YesNo,MessageBoxIcon.Question,MessageBoxDefaultButton.Button2)!=DialogResult.Yes)return 0;
                var folder=Directory.CreateDirectory(Path.GetDirectoryName(consent)!);
                Gate.Check(!folder.Attributes.HasFlag(FileAttributes.ReparsePoint),"本地设置目录异常");
                using var file=new FileStream(consent,FileMode.CreateNew,FileAccess.Write,FileShare.None);
                file.Write("v1"u8);
            }
            using var companion=new Companion(args.Length==1,first?null:mutex);
            Application.Run(companion);
            return 0;
        }
        catch(Exception e){
            Console.Error.WriteLine(e is Gate?e.Message:e.GetType().Name);
            return 1;
        }
    }
}
