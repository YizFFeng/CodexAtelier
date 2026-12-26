using System.Text.Json;
using System.Text.RegularExpressions;
record Target(string Id);
sealed class Endpoint(DailyPipe pipe)
{
    internal readonly string World="Atelier-Daily-"+Guid.NewGuid().ToString("N");
    internal void Guard() => pipe.Guard();
    internal void CheckWindow()
    {
        Guard();
        var p = pipe.Host!;
        p.Refresh();
        Gate.Check(p.MainWindowHandle != IntPtr.Zero, "客户端没有可见主窗口");
    }
    internal static bool LocalPage(string? url) => url is not null &&
        url.StartsWith("app://-/", StringComparison.Ordinal) && Uri.TryCreate(url, UriKind.Absolute, out var parsed) &&
        parsed.Host == "-" && parsed.UserInfo.Length == 0 && parsed.Port == -1 &&
        Regex.IsMatch(parsed.AbsolutePath, @"\A/(?:index\.html|new/?|(?:local|remote)/[a-zA-Z0-9_-]{1,96}|settings(?:/(?:general|general-settings|accessibility|personalization|keyboard-shortcuts|notifications|git-settings|worktrees))?)?\z") &&
        parsed.Fragment.Length == 0 && !url.Contains('\\') && !url.Split('?')[0].Contains("..");
    internal static Target Select(JsonElement array)
    {
        var pages = array.EnumerateArray().Where(t => t.GetProperty("type").GetString() == "page"
            && LocalPage(t.GetProperty("url").GetString())).ToList();
        Gate.Check(pages.Count == 1, "无法确认唯一 page");
        var page = pages.Single();
        Gate.Check(LocalPage(page.GetProperty("url").GetString()), "非本地主页面");
        var id = page.GetProperty("targetId").GetString() ?? "";
        Gate.Check(Regex.IsMatch(id, @"\A[a-fA-F0-9]{32}\z"), "未知目标格式");
        return new(id);
    }
    internal async Task<Target> Discover() => Select((await pipe.Call("Target.getTargets", new { })).GetProperty("targetInfos"));
    internal async Task<string> Attach(Target target)
    {
        CheckWindow();
        Gate.Check(target == await Discover(), "页面已变更");
        var session = (await pipe.Call("Target.attachToTarget", new { targetId = target.Id, flatten = true })).GetProperty("sessionId").GetString();
        return session ?? throw new Gate("未建立管道会话");
    }
    internal Task<JsonElement> Request(string method, object param, string session) => pipe.Call(method, param, session);
    internal async Task Detach(string session) => await pipe.Call("Target.detachFromTarget", new { sessionId = session });
}
