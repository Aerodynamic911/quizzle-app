import ExpoModulesCore
import FirebaseCore
import StoreKit

public class QuizzleMesureAppDelegate: ExpoAppDelegateSubscriber {
  public func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    // La collecte reste coupée (Info.plist) tant que le joueur n'a pas accepté.
    if FirebaseApp.app() == nil, Bundle.main.path(forResource: "GoogleService-Info", ofType: "plist") != nil {
      FirebaseApp.configure()
    }
    signalerInstallationApple()
    return true
  }

  // SKAdNetwork : Apple compte l'installation lui-même, sans aucune donnée sur la personne. Une seule fois.
  private func signalerInstallationApple() {
    let cle = "quizzle.skan.signale"
    guard !UserDefaults.standard.bool(forKey: cle) else { return }
    if #available(iOS 15.4, *) {
      SKAdNetwork.updatePostbackConversionValue(0) { _ in }
      UserDefaults.standard.set(true, forKey: cle)
    }
  }
}
