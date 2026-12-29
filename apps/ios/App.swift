import UIKit
import WebKit

/// Severa Flor en una app de iPhone: el juego va adentro y se sirve con una dirección propia.
@main
final class Delegado: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ app: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        app.isIdleTimerDisabled = true // nadie quiere que la mesa se apague a mitad de un reto
        let w = UIWindow(frame: UIScreen.main.bounds)
        w.rootViewController = Juego()
        w.makeKeyAndVisible()
        window = w
        return true
    }
}

final class Archivos: NSObject, WKURLSchemeHandler {
    func webView(_ v: WKWebView, start t: WKURLSchemeTask) {
        guard let url = t.request.url else { return t.didFailWithError(URLError(.badURL)) }
        let nombre = url.path.isEmpty || url.path == "/" ? "index.html" : url.lastPathComponent
        let tipos = ["html": "text/html", "css": "text/css", "js": "text/javascript"]
        guard let tipo = tipos[(nombre as NSString).pathExtension],
              let datos = try? Data(contentsOf: Bundle.main.bundleURL.appendingPathComponent("web/\(nombre)")),
              let r = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": "\(tipo); charset=utf-8", "Content-Length": "\(datos.count)"])
        else { return t.didFailWithError(URLError(.fileDoesNotExist)) }
        t.didReceive(r)
        t.didReceive(datos)
        t.didFinish()
    }
    func webView(_ v: WKWebView, stop t: WKURLSchemeTask) {}
}

final class Juego: UIViewController, WKNavigationDelegate, WKScriptMessageHandler {
    private let inicio = URL(string: "severaflor://localhost/")!
    private let golpe = UIImpactFeedbackGenerator(style: .medium)
    private var web: WKWebView!
    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }

    override func viewDidLoad() {
        super.viewDidLoad()
        let rojo = UIColor(red: 165 / 255, green: 29 / 255, blue: 45 / 255, alpha: 1)
        let c = WKWebViewConfiguration()
        c.setURLSchemeHandler(Archivos(), forURLScheme: "severaflor")
        c.applicationNameForUserAgent = "SeveraFlorApp/1"
        c.allowsInlineMediaPlayback = true
        c.mediaTypesRequiringUserActionForPlayback = []
        // iPhone no deja vibrar desde una página; la app sí puede
        c.userContentController.addUserScript(WKUserScript(source: "navigator.vibrate = (p) => { webkit.messageHandlers.vibrar.postMessage([p].flat().map(Number)); return true; };", injectionTime: .atDocumentStart, forMainFrameOnly: false))
        c.userContentController.add(self, name: "vibrar")
        web = WKWebView(frame: view.bounds, configuration: c)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.isOpaque = false
        web.backgroundColor = rojo
        view.backgroundColor = rojo
        web.navigationDelegate = self
        view.addSubview(web)
        web.load(URLRequest(url: inicio))
    }

    // Los números van en pareja: vibra, espera, vibra…
    func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) {
        guard let ritmo = m.body as? [Double] else { return }
        var cuando = 0.0
        for (i, ms) in ritmo.prefix(20).enumerated() {
            if i % 2 == 0, ms > 0 { DispatchQueue.main.asyncAfter(deadline: .now() + cuando / 1000) { [golpe] in golpe.impactOccurred() } }
            cuando += ms
        }
    }

    func webView(_ v: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let u = a.request.url, u.scheme == "https" else { return decisionHandler(.allow) }
        UIApplication.shared.open(u)
        decisionHandler(.cancel)
    }

    func webViewWebContentProcessDidTerminate(_ v: WKWebView) { v.load(URLRequest(url: inicio)) } // faltó memoria: abre otra vez con la partida guardada
}
