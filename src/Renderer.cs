using System.Text.Json;
sealed partial class Renderer(Endpoint ep, Target page) : IAsyncDisposable
{
    int context;
    string? session;
    Task<JsonElement> Request(string method, object param) => ep.Request(method, param, session ?? throw new Gate("会话未连接"));
    internal async Task Connect()
    {
        session = await ep.Attach(page);
        var tree = (await Request("Page.getFrameTree", new { })).GetProperty("frameTree");
        var frame = tree.GetProperty("frame");
        Gate.Check(Endpoint.LocalPage(frame.GetProperty("url").GetString()) && !frame.TryGetProperty("parentId", out _), "拒绝非本地主框架");
        ep.CheckWindow();
        context = (await Request("Page.createIsolatedWorld", new { frameId = frame.GetProperty("id").GetString(), worldName = ep.World })).GetProperty("executionContextId").GetInt32();
        Console.WriteLine("已连接日常客户端顶层页面的隔离环境");
    }
    async Task<JsonElement> Fixed(string expression)
    {
        var result = await Request("Runtime.evaluate", new { expression, contextId = context, returnByValue = true, awaitPromise = true, timeout = 5000 });
        Gate.Check(!result.TryGetProperty("exceptionDetails", out _), "固定探针执行失败");
        return result.GetProperty("result").GetProperty("value");
    }
    internal async Task CheckShell()
    {
        var info = await Fixed("""
            (()=>{
              const count=s=>Array.from(document.querySelectorAll(s)).filter(e=>!e.closest('[data-app-shell-active-page="false"]')).length;
              return {top:window===window.top,ready:document.readyState==="complete",
               local:location.protocol==="app:" && location.host==="-",
               root:count("body > #root"),electron:document.documentElement.dataset.codexWindowType==="electron",
               dark:document.documentElement.dataset.theme==="dark"||document.documentElement.classList.contains('dark')||getComputedStyle(document.documentElement).colorScheme==="dark",
               standard:document.documentElement.dataset.windowType==="electron"&&!document.documentElement.classList.contains("compact-window"),
               chrome:!!document.documentElement.dataset.codexWindowChrome,
               full:document.getElementById('root')?.getBoundingClientRect().width>=innerWidth-2,
               localRoute:/^\/(?:index\.html|new\/?|(?:local|remote)\/[a-zA-Z0-9_-]{1,96}|settings(?:\/(?:general|general-settings|accessibility|personalization|keyboard-shortcuts|notifications|git-settings|worktrees))?)?$/.test(location.pathname)&&!location.hash,styles:count('style[data-codex-app-themes]'),
               fields:count('input[type=password],input[type=email]'),
               normalSize:innerWidth>=320 && innerHeight>=240,
               header:count("header[data-window-titlebar]"),bars:count("[data-window-titlebar]"),
               sidebar:count("[data-sidebar-navigation-root],.app-shell-left-panel"),workspace:count("[data-app-shell-workspace],[data-settings-panel],[data-transcript-key],[data-app-shell-main-pane]"),
               composer:count("[data-codex-composer-root]"),approvals:count("[data-codex-approval-surface]"),
               dialogs:count('[role="dialog"],[role="alertdialog"]'),
               themed:!!getComputedStyle(document.documentElement).getPropertyValue('--app-color-background-surface').trim(),
               visible:document.visibilityState==="visible"};
            })()
            """);
        
        ep.CheckWindow();
        foreach (var k in new[] { "top", "ready", "local", "electron", "standard", "chrome", "themed", "full", "normalSize", "localRoute" })
            Gate.Check(info.GetProperty(k).GetBoolean(), "非标准外壳 " + k);
        Gate.Check(!info.GetProperty("dark").GetBoolean(),"请到 Codex 外观设置切换到浅色模式");
        // Only the parentless frame in Connect is eligible. An unrelated embedded
        // preview can coexist with a chat and gets no isolated world or assets.
        foreach (var k in new[] { "fields", "dialogs", "approvals" })
            Gate.Check(info.GetProperty(k).GetInt32() == 0, "敏感区域存在 " + k);
        Gate.Check(new[]{"sidebar","workspace","composer"}.Any(k=>info.GetProperty(k).GetInt32()>0),"请在官方窗口登录并进入主界面");
        Gate.Check(info.GetProperty("root").GetInt32() == 1 && info.GetProperty("styles").GetInt32() == 1, "根元素或主题表不唯一");
    }
    public async ValueTask DisposeAsync()
    {
        if(session is not null) { try { await ep.Detach(session); } catch (Gate) {} }
        session=null;
    }
}
