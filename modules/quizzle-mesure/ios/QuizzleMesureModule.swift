import ExpoModulesCore
import FirebaseAnalytics
import FirebaseCore

public class QuizzleMesureModule: Module {
  public func definition() -> ModuleDefinition {
    Name("QuizzleMesure")

    // Vrai seulement si l'appli a été construite avec GoogleService-Info.plist.
    Function("disponible") { () -> Bool in
      FirebaseApp.app() != nil
    }

    // Applique le choix du joueur. La publicité personnalisée reste toujours refusée.
    Function("regler") { (accepte: Bool) in
      guard FirebaseApp.app() != nil else { return }
      let etat: ConsentStatus = accepte ? .granted : .denied
      Analytics.setConsent([
        .analyticsStorage: etat,
        .adStorage: etat,
        .adUserData: etat,
        .adPersonalization: .denied,
      ])
      Analytics.setAnalyticsCollectionEnabled(accepte)
    }
  }
}
