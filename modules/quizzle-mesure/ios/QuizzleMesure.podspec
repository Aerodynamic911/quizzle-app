Pod::Spec.new do |s|
  s.name           = 'QuizzleMesure'
  s.version        = '1.0.0'
  s.summary        = 'Mesure des installations venues de la publicité (iPhone seulement)'
  s.description    = s.summary
  s.author         = 'Occitan Games'
  s.homepage       = 'https://occitangames.com'
  s.license        = 'UNLICENSED'
  s.platforms      = { :ios => '15.1' }
  s.source         = { git: '' }
  s.static_framework = true
  s.swift_version  = '5.9'

  s.dependency 'ExpoModulesCore'
  # « Core » : Firebase Analytics SANS identifiant publicitaire (IDFA), donc sans demande de suivi Apple.
  s.dependency 'FirebaseAnalytics/Core', '>= 12.12.1', '< 13'
  # Mesure sur l'appareil (sans envoyer de donnée personnelle), pour les campagnes Google Ads iOS.
  s.dependency 'GoogleAdsOnDeviceConversion'

  s.source_files = '**/*.{h,m,swift}'
end
