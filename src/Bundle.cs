using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

// Only compiled-in art and controls are accepted. No package loader or user scripts.
static class Bundle
{
    internal const int Count=12;
    static byte[] Resource(string name)
    {
        using var stream=typeof(Bundle).Assembly.GetManifestResourceStream(name) ?? throw new Gate("资源缺失 "+name);
        var bytes=new byte[checked((int)stream.Length)];
        stream.ReadExactly(bytes);
        return bytes;
    }
    static string Text(string name)=>Encoding.UTF8.GetString(Resource(name));
    internal static void Check()
    {
        using var json=JsonDocument.Parse(Resource("index.json"));
        var ids=new HashSet<Guid>();
        int i=0;
        foreach(var theme in json.RootElement.EnumerateArray()){
            var bytes=Resource(i+".webp");
            Gate.Check(ids.Add(theme.GetProperty("id").GetGuid()) &&
                bytes.Length is > 16 and < 2_000_000 &&
                bytes.AsSpan(8,4).SequenceEqual("WEBP"u8) &&
                Convert.ToHexString(SHA256.HashData(bytes)).Equals(theme.GetProperty("sha256").GetString(),StringComparison.OrdinalIgnoreCase),"插画校验失败");
            foreach(var token in new[]{"text","accent","background","panel","border","muted"})
                Gate.Check(Regex.IsMatch(theme.GetProperty("palette").GetProperty(token).GetString()??"", @"\A#[a-fA-F0-9]{6}\z"),"颜色无效");
            i++;
        }
        Gate.Check(i==Count && Install().Contains("function createChatArt()"),"内置主题不完整");
    }
    internal static string Stage(int index)
    {
        Gate.Check(index>=0 && index<Count,"插画索引无效");
        string base64=Convert.ToBase64String(Resource(index+".webp"));
        return "(()=>{const data=atob('"+base64+"');const b=new Uint8Array(data.length);"+
            "for(let i=0;i<b.length;i++)b[i]=data.charCodeAt(i);"+
            "return globalThis.atelierImages.push(URL.createObjectURL(new Blob([b],{type:'image/webp'})));})()";
    }
    internal const string Clear="(()=>{for(const u of globalThis.atelierImages||[])URL.revokeObjectURL(u);globalThis.atelierImages=[];return true})()";
    internal static string Install()
    {
        string program=Text("runtime.js").Replace("/* CONTROLS */",
            string.Join("\n",new[]{"chooser.js","rail.js","motion.js","travel.js","panel.js"}.Select(Text)));
        return "(()=>{"+program+"\nconst scenes="+Text("index.json")+";"+
            "if(globalThis.atelierImages.length!==scenes.length)return false;"+
            "scenes.forEach((e,i)=>e.url=globalThis.atelierImages[i]);"+
            "const ok=installAtelier(scenes,"+JsonSerializer.Serialize(Text("shell.css"))+","+
            JsonSerializer.Serialize(Text("controls.css"))+");if(ok)globalThis.atelierImages=[];return ok})()";
    }
}
sealed partial class Renderer
{
    internal async Task<bool> Alive()=> (await Fixed("globalThis.atelierCompanion?.alive()===true")).GetBoolean();
    internal async Task Install()
    {
        await CheckShell();
        if(await Alive())return;
        await Fixed(Bundle.Clear);
        try
        {
            for(int i=0;i<Bundle.Count;i++)
                Gate.Check((await Fixed(Bundle.Stage(i))).GetInt32()==i+1,"背景资源未就绪");
            await CheckShell();
            Gate.Check((await Fixed(Bundle.Install())).GetBoolean(),"检测到其他美化面板，已暂停");
        }
        catch
        {
            try { await Fixed(Bundle.Clear); } catch(Gate) {}
            throw;
        }
    }
    internal async Task Pause(bool pause)
    {
        await Fixed(pause?"(globalThis.atelierCompanion?.pause(true),true)":"(globalThis.atelierCompanion?.pause(false),true)");
    }
}
