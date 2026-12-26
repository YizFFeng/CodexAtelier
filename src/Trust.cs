using System.Diagnostics;
using System.Security.Cryptography;
using System.Text;
using System.Runtime.InteropServices;
using System.Text.Json;

sealed class Gate(string reason) : Exception(reason)
{
    internal static void Check(bool ok, string reason) { if (!ok) throw new Gate(reason); }
}

static class Trust
{
    public const string Family = "OpenAI.Codex_2p2nqsd0c76g0";
    public const string Package = "OpenAI.Codex_26.1218.6710.0_x64__2p2nqsd0c76g0";
    public static readonly string App = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "WindowsApps", Package, "app");
    public static readonly string Exe = Path.Combine(App, "ChatGPT.exe");
    static readonly Dictionary<string, string> Known = new()
    {
        ["ChatGPT.exe"] = "213e9f9d4ed7aef6be06b202e2744950180b738fc3e5d5f1f0e463c344fbc008",
        [@"resources\app.asar"] = "989c8e9108b1cc6c60e794d6ab3269371a77a18e3cd2de274294219b9e2b3475",
        [@"resources\webview.asar"] = "8e54adc3b708eadda820e26873107b793e1c56575cd3cf5752722a67459699f0"
    };
    public static string PowerShell(string script)
    {
        var info = new ProcessStartInfo(Path.Combine(Environment.SystemDirectory, @"WindowsPowerShell\v1.0\powershell.exe"))
        {
            UseShellExecute = false,
            CreateNoWindow = true,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            StandardOutputEncoding = Encoding.UTF8
        };
        foreach (var a in new[]{"-NoLogo","-NoProfile","-NonInteractive","-Command",
            "$ErrorActionPreference='Stop';[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false);"+script}) info.ArgumentList.Add(a);
        info.Environment.Remove("PSModulePath");
        using var p = Process.Start(info) ?? throw new Gate("无法运行 Windows 检查");
        var output = p.StandardOutput.ReadToEndAsync();
        var err = p.StandardError.ReadToEndAsync();
        Gate.Check(p.WaitForExit(25000) && p.ExitCode == 0, "Windows 身份检查失败或无权限。已停止。");
        return output.GetAwaiter().GetResult().Trim();
    }
    public static Dictionary<string, string> Audit()
    {
        var result = PowerShell("""
            $p=Get-AppxPackage -Name OpenAI.Codex
            if(@($p).Count -ne 1 -or $p.Status -ne 'Ok' -or $p.SignatureKind -ne 'Store'){exit 2}
            $m=Get-AppxPackageManifest -Package $p.PackageFullName
            $e=($m.Package.Applications.Application | Where-Object {$_.Id -eq 'App'}).Executable
            $path=Join-Path $p.InstallLocation $e
            $s=Get-AuthenticodeSignature -LiteralPath $path
            if ($s.Status -ne 'Valid' -or $s.SignerCertificate.GetNameInfo('SimpleName',$false) -ne 'OpenAI OpCo, LLC'){exit 3}
            [pscustomobject]@{pkg=$p.PackageFullName;exe=$path} | ConvertTo-Json -Compress
            """);
        using var j = JsonDocument.Parse(result);
        string? pkg = j.RootElement.GetProperty("pkg").GetString();
        Console.WriteLine("Store / 签名有效 / " + pkg);
        Gate.Check(pkg == Package && Path.GetFullPath(j.RootElement.GetProperty("exe").GetString()!).Equals(Exe, StringComparison.OrdinalIgnoreCase), "未审计的客户端版本或入口");
        var hashes = new Dictionary<string, string>();
        foreach (var item in Known)
        {
            using var f = File.OpenRead(Path.Combine(App, item.Key));
            var sha = Convert.ToHexString(SHA256.HashData(f)).ToLowerInvariant();
            Gate.Check(sha == item.Value, "安装文件与基线不符 " + item.Key);
            hashes[item.Key] = sha;
        }
        Console.WriteLine("三个核心文件 SHA-256 与审计一致");
        return hashes;
    }
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, ExactSpelling = true)]
    static extern int GetPackageFullName(IntPtr process, ref uint length, StringBuilder name);
    static readonly int SessionId = CurrentSession();
    static int CurrentSession(){using var p=Process.GetCurrentProcess();return p.SessionId;}
    public static void CheckProcess(Process p, long ticks)
    {
        Gate.Check(!p.HasExited && p.StartTime.ToUniversalTime().Ticks == ticks &&
            p.SessionId == SessionId &&
            string.Equals(p.MainModule?.FileName, Exe, StringComparison.OrdinalIgnoreCase), "进程路径、会话或创建时间不符");
        var sb = new StringBuilder(512); uint len = 512;
        var error = GetPackageFullName(p.Handle, ref len, sb);
        // A signed WindowsApps full-trust executable can run with no package
        // identity. This never authorizes a connection by itself.
        Gate.Check(error == 15700 || (error == 0 && sb.ToString() == Package), $"进程包身份不符 PID {p.Id}，Windows 返回 {error}");
    }
    public static bool Occupied()
    {
        bool any=false;
        using var current=Process.GetCurrentProcess();
        foreach(var p in Process.GetProcessesByName("ChatGPT"))using(p)
        {
            try { if(!p.HasExited && p.SessionId==current.SessionId && string.Equals(p.MainModule?.FileName,Exe,StringComparison.OrdinalIgnoreCase))any=true; }
            catch (InvalidOperationException) { any=true; }
            catch (System.ComponentModel.Win32Exception) { any=true; }
        }
        return any;
    }
}
