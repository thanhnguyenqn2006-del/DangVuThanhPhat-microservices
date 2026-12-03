$info = sqllocaldb info MSSQLLocalDB
$pipeLine = $info | Where-Object { $_ -match 'Instance pipe name:' }
if (-not $pipeLine -or $pipeLine -match 'Instance pipe name:\s*$') {
    sqllocaldb start MSSQLLocalDB | Out-Null
    $info = sqllocaldb info MSSQLLocalDB
    $pipeLine = $info | Where-Object { $_ -match 'Instance pipe name:' }
}
$fullPipe = ($pipeLine -split 'Instance pipe name:\s*')[1].Trim()
$pipeName = $fullPipe -replace '^np:\\\\\.\\pipe\\', ''

Add-Type -TypeDefinition @"
using System;
using System.IO.Pipes;
using System.Net;
using System.Net.Sockets;
using System.Threading.Tasks;

public class LocalDbPipeProxy {
    public static void Start(string pipeName, int port) {
        var listener = new TcpListener(IPAddress.Loopback, port);
        listener.Start();
        Console.WriteLine("SQL Server LocalDB TCP Proxy listening on 127.0.0.1:" + port + " -> \\\\.\\pipe\\" + pipeName);
        while (true) {
            var client = listener.AcceptTcpClient();
            Task.Run(() => Handle(client, pipeName));
        }
    }
    static void Handle(TcpClient tcp, string pipeName) {
        try {
            using (tcp)
            using (var net = tcp.GetStream())
            using (var pipe = new NamedPipeClientStream(".", pipeName, PipeDirection.InOut, PipeOptions.Asynchronous)) {
                pipe.Connect(5000);
                var t1 = net.CopyToAsync(pipe);
                var t2 = pipe.CopyToAsync(net);
                Task.WhenAny(t1, t2).Wait();
            }
        } catch (Exception) {}
    }
}
"@

[LocalDbPipeProxy]::Start($pipeName, 1433)

