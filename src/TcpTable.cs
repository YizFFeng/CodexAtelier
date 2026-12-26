using System.Diagnostics;
using System.Net;
using System.Runtime.InteropServices;
record Listener(IPAddress Address, int Port, int Pid);

static class TcpTable
{
    [DllImport("iphlpapi.dll")]
    static extern uint GetExtendedTcpTable(IntPtr buffer, ref int size, bool sort, int family, int tableClass, uint reserved);
    public static List<Listener> Read()
    {
        var rows = new List<Listener>();
        foreach (int af in new[] { 2, 23 })
        {
            int size = 0, stride = af == 2 ? 24 : 56;
            bool done = false;
            for (int trial = 0; trial < 5 && !done; trial++)
            {
                var buf = size > 0 ? Marshal.AllocHGlobal(size) : IntPtr.Zero;
                try
                {
                    uint code = GetExtendedTcpTable(buf, ref size, false, af, 3, 0);
                    if (code == 122) continue;
                    Gate.Check(code == 0 && buf != IntPtr.Zero, "TCP 表不可用");
                    int n = Marshal.ReadInt32(buf);
                    Gate.Check(n >= 0 && n <= (size - 4) / stride, "TCP 表不完整");
                    for (int i = 0; i < n; i++)
                    {
                        var row = buf + 4 + i * stride;
                        var addr = new byte[af == 2 ? 4 : 16];
                        Marshal.Copy(row + (af == 2 ? 4 : 0), addr, 0, addr.Length);
                        int offset = af == 2 ? 8 : 20;
                        int port = Marshal.ReadByte(row, offset) * 256 + Marshal.ReadByte(row, offset + 1);
                        rows.Add(new(new IPAddress(addr), port, Marshal.ReadInt32(row, stride - 4)));
                    }
                    done = true;
                }
                finally { if (buf != IntPtr.Zero) Marshal.FreeHGlobal(buf); }
            }
            Gate.Check(done, "无法确认全部 IPv4 和 IPv6 监听者");
        }
        return rows;
    }
}
