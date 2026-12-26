using System.Diagnostics;
using System.IO.Pipes;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.Json;

sealed class DailyPipe : IDisposable
{
    const string K = "kernel32.dll";
    [StructLayout(LayoutKind.Sequential)]
    struct StartupEx
    {
        public int cb; public IntPtr reserved, desktop, title;
        public uint x, y, w, h, cx, cy, fill, flags;
        public ushort show, extra;
        public IntPtr reserved2, input, output, error, attributes;
    }
    [StructLayout(LayoutKind.Sequential)]
    struct ProcInfo { public IntPtr process, thread; public int pid, tid; }
    [DllImport(K, SetLastError = true)] static extern bool InitializeProcThreadAttributeList(IntPtr p, int count, int flags, ref nuint bytes);
    [DllImport(K, SetLastError = true)] static extern bool UpdateProcThreadAttribute(IntPtr p, int flags, nuint key, IntPtr data, nuint bytes, IntPtr prior, IntPtr returned);
    [DllImport(K)] static extern void DeleteProcThreadAttributeList(IntPtr p);
    [DllImport(K)] static extern bool CloseHandle(IntPtr h);
    [DllImport(K, CharSet = CharSet.Unicode, SetLastError = true)]
    static extern bool CreateProcessW(string exe, StringBuilder args, IntPtr proc, IntPtr thread, bool inherit, uint flags, IntPtr env, string cwd, ref StartupEx si, out ProcInfo pi);
    [DllImport(K, SetLastError = true)] static extern bool PeekNamedPipe(IntPtr pipe, IntPtr buffer, uint len, IntPtr read, out uint avail, IntPtr left);
    readonly AnonymousPipeServerStream send = new(PipeDirection.Out, HandleInheritability.Inheritable);
    readonly AnonymousPipeServerStream receive = new(PipeDirection.In, HandleInheritability.Inheritable);
    internal readonly string Folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "CodexAtelier", "Sessions", Guid.NewGuid().ToString("N"));
    internal Process? Host;
    internal long Birth;
    internal bool Closed;
    public void Dispose()
    {
        if (Closed) return;
        Closed = true; send.Dispose(); receive.Dispose();
    }
    internal void Record(string filename, object data)
    {
        using var file = new FileStream(Path.Combine(Folder, filename + ".json"), FileMode.CreateNew, FileAccess.Write, FileShare.None);
        JsonSerializer.Serialize(file, data, new JsonSerializerOptions { WriteIndented = true }); file.Flush(true);
    }
    internal static string[] Flags(long input,long output) => ["--remote-debugging-pipe",$"--remote-debugging-io-pipes={input},{output}"];
    internal static void CheckEnvironment() => CheckEnvironment(Environment.GetEnvironmentVariable);
    internal static void CheckEnvironment(Func<string,string?> read)
    {
        // CreateProcessW inherits CODEX_HOME unchanged. Never open or log that directory.
        foreach(var name in new[]{"CODEX_ELECTRON_USER_DATA_PATH","ELECTRON_RUN_AS_NODE","ELECTRON_EXTRA_LAUNCH_ARGS","NODE_OPTIONS"})
            Gate.Check(string.IsNullOrWhiteSpace(read(name)), "存在自定义启动环境 "+name+"，请从资源管理器启动");
    }
    internal void Start(Dictionary<string, string> hashes)
    {
        CheckEnvironment();
        Gate.Check(!Trust.Occupied(),"仍有客户端在运行，请正常退出后再启动");
        Gate.Check(!Directory.Exists(Folder),"备份目录已存在");
        foreach(var dir in new[]{Path.GetDirectoryName(Path.GetDirectoryName(Folder))!,Path.GetDirectoryName(Folder)!,Folder}){
            Directory.CreateDirectory(dir);
            Gate.Check(!File.GetAttributes(dir).HasFlag(FileAttributes.ReparsePoint),"备份目录不可为链接");
        }
        var flags=Flags(send.ClientSafePipeHandle.DangerousGetHandle().ToInt64(),receive.ClientSafePipeHandle.DangerousGetHandle().ToInt64());
        var handles = new[] {send.ClientSafePipeHandle.DangerousGetHandle(), receive.ClientSafePipeHandle.DangerousGetHandle()};
        Record("before",new{utc=DateTime.UtcNow,exe=Trust.Exe,entry=Trust.Family+"!App",hashes,flags,defaultProfile=true,persistentChanges=false,restore="Remove session theme, exit Codex normally, then launch from original Start menu entry."});
        Gate.Check(!Trust.Occupied(),"请先退出所有 Codex 窗口");
        var cmd = new StringBuilder("\"" + Trust.Exe + "\" " + string.Join(" ", flags.Select(s => "\"" + s + "\"")));
        nuint needed = 0;
        InitializeProcThreadAttributeList(IntPtr.Zero, 1, 0, ref needed);
        Gate.Check(needed > 0 && needed < 65536, "无法准备管道句柄列表");
        var storage = Marshal.AllocHGlobal((int)needed);
        var data = Marshal.AllocHGlobal(IntPtr.Size * 2);
        bool ready = false;
        try
        {
            ready = InitializeProcThreadAttributeList(storage, 1, 0, ref needed);
            Gate.Check(ready, "初始化继承列表失败");
            Marshal.Copy(handles, 0, data, 2);
            Gate.Check(UpdateProcThreadAttribute(storage, 0, 0x20002, data, (nuint)IntPtr.Size * 2, IntPtr.Zero, IntPtr.Zero), "仅继承两个管道句柄失败");
            var startup = new StartupEx { cb = Marshal.SizeOf<StartupEx>(), attributes = storage };
            // EXTENDED_STARTUPINFO_PRESENT | CREATE_UNICODE_ENVIRONMENT
            if (!CreateProcessW(Trust.Exe, cmd, IntPtr.Zero, IntPtr.Zero, true, 0x80400, IntPtr.Zero, Trust.App, ref startup, out var pi))
                throw new Gate("启动失败 " + Marshal.GetLastWin32Error());
            try
            {
                Host = Process.GetProcessById(pi.pid);
                Birth = Host.StartTime.ToUniversalTime().Ticks;
                Console.WriteLine($"已启动日常客户端 PID {pi.pid}。");
            }
            finally { CloseHandle(pi.thread); CloseHandle(pi.process); }
        }
        finally
        {
            if (ready) DeleteProcThreadAttributeList(storage);
            Marshal.FreeHGlobal(data); Marshal.FreeHGlobal(storage);
            send.DisposeLocalCopyOfClientHandle(); receive.DisposeLocalCopyOfClientHandle();
        }
        Record("instance", new { pid = Host.Id, Birth });

        Guard();
        var check = Trust.PowerShell($$"""
          $c=(Get-CimInstance Win32_Process -Filter 'ProcessId={{Host.Id}}').CommandLine.Replace('"','')
          $e='{{string.Join(" ", flags).Replace("'", "''")}}'
          if ($c -eq ('{{Trust.Exe}} '+$e)){'OK'}
          """);
        Gate.Check(check == "OK", "启动开关与备份不符");
        Guard();
    }
    internal int Samples;
    internal void Guard()
    {
        if (Host == null) throw new Gate("缺少客户端进程");
        Trust.CheckProcess(Host, Birth);
        Gate.Check(!TcpTable.Read().Any(r => r.Pid == Host.Id), "发现非预期调试文件或 TCP 监听");
        Samples++;
    }
    int seq;
    readonly List<byte> pending = new();
    internal async Task<JsonElement> Call(string method, object param, string? session = null, int ms = 5000)
    {
        Guard();
        int id = ++seq;
        var request = new Dictionary<string, object> { { "id", id }, { "method", method }, { "params", param } };
        if (session != null) request["sessionId"] = session;
        Gate.Check(method is "Browser.getVersion" or "Target.getTargets" or "Target.attachToTarget"
            or "Target.detachFromTarget" or "Page.createIsolatedWorld" or "Page.getFrameTree"
            or "Runtime.evaluate", "未支持的主题操作");
        var frame = JsonSerializer.SerializeToUtf8Bytes(request);
        var sw = Stopwatch.StartNew();
        await Task.Run(() => { send.Write(frame); send.WriteByte(0); send.Flush(); }).WaitAsync(TimeSpan.FromMilliseconds(ms));
        byte[] buf = new byte[8192];
        while (sw.ElapsedMilliseconds < ms)
        {
            int at = pending.IndexOf(0);
            if (at < 0)
            {
                if (!PeekNamedPipe(receive.SafePipeHandle.DangerousGetHandle(), IntPtr.Zero, 0, IntPtr.Zero, out uint avail, IntPtr.Zero)) throw new Gate("调试管道已关闭");
                if (avail == 0) { await Task.Delay(15); continue; }
                var n = receive.Read(buf, 0, Math.Min((int)avail, buf.Length));
                Gate.Check(n > 0 && pending.Count + n <= 512 * 1024, "CDP 消息过长或已断开");
                pending.AddRange(buf.AsSpan(0, n).ToArray()); continue;
            }
            using var doc = JsonDocument.Parse(pending.GetRange(0, at).ToArray(), new() { MaxDepth = 24 });
            pending.RemoveRange(0, at + 1);
            var response = doc.RootElement;
            if (!response.TryGetProperty("id", out var rid) || rid.GetInt32()<id) continue;
            Gate.Check(rid.GetInt32() == id && (!response.TryGetProperty("sessionId", out var sid) ? session == null : sid.GetString() == session), "响应和会话不符");
            if (response.TryGetProperty("error", out var e)) throw new Gate(method + " 协议错误 " + e.GetProperty("code").GetInt32());
            Guard();
            return response.GetProperty("result").Clone();
        }
        throw new Gate("等待匿名管道超时 " + method);
    }
}
