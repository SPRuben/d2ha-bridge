'use strict';
// Keys are the original UI strings. Device names and protocol values are never translated.
const messages = {
 'light_type':['Lichttyp','Type de lumière'],
 'light_type_auto':['Automatisch erkennen','Détection automatique'],
 'light_type_onoff':['Ein/Aus (0–1)','Marche/arrêt (0–1)'],
 'light_type_dimmer':['Dimmer (0–100 %)','Variateur (0–100 %)'],
 'light_type_help':['Automatisch: Ein empfangener Wert über 1 bis 100 erkennt einen Dimmer dauerhaft. Bei nur 0 oder 1 den Typ bei Bedarf selbst wählen.','Automatique : une valeur reçue supérieure à 1 et jusqu’à 100 identifie durablement un variateur. Pour 0 ou 1 seulement, choisissez le type si nécessaire.'],
 'light_mode_invalid':['Ungültiger Lichttyp','Type de lumière invalide'],
 'Schalter':['Schalter','Interrupteur'],
 'state_switch_on':['Ein','Activé'],
 'state_switch_off':['Aus','Désactivé'],
 'ui_demo_status':['Demo · keine Live-Verbindung','Démo · aucune connexion en direct'],
 'ui_temperature_input':['Solltemperatur (°C)','Température cible (°C)'],
 'ui_temperature_test':['Temperatur testen','Tester la température'],
 'ui_assignment_hint':['Übernahme beim nächsten Bridge-Start. Kein Gerätebefehl.','Application au prochain démarrage du pont. Aucune commande d’appareil.'],
 'ui_assignment_review':['Zuordnung prüfen und bestätigen. Sie wird beim nächsten Bridge-Start übernommen.','Vérifiez et confirmez l’affectation. Elle sera appliquée au prochain démarrage du pont.'],
 'ui_cover_mapping_hint':['Rollläden: Legacy-Zuordnung prüfen. Auf/Ab/Stopp, keine Prozentsteuerung.','Volets : vérifiez l’affectation héritée. Montée/descente/stop, sans commande en pourcentage.'],
 'review_changed':['{count} Einträge werden neu angelegt oder angepasst.','{count} entrées seront ajoutées ou modifiées.'],
 'review_removed':['{count} Zuordnungen werden entfernt, nicht die physischen Geräte.','{count} affectations seront retirées, pas les appareils physiques.'],
 'review_changed_entry':['Neu oder angepasst: {entry}.','Ajout ou modification : {entry}.'],
 'review_removed_entry':['Entfernen: {entry}.','Retrait : {entry}.'],
 'review_legacy':['{count} Rollläden wechseln zu Auf/Ab/Stopp ohne Prozentsteuerung.','{count} volets passent en montée/descente/stop sans commande en pourcentage.'],
 'review_assignment':['Zuordnung: {category} · {name}. Technische Endpunkte unten kontrollieren.','Affectation : {category} · {name}. Vérifiez les points techniques ci-dessous.'],
 'review_identity':['Geräteidentitäten werden geändert oder entfernt. Automationen und HomeKit-Zuordnungen können betroffen sein.','Des identités d’appareil seront modifiées ou retirées. Les automatisations et affectations HomeKit peuvent être touchées.'],
 'review_restart':['Erst nach Bestätigung vormerken. Übernahme beim nächsten Bridge-Start; es wird kein Gerätebefehl gesendet.','Préparer seulement après confirmation. Application au prochain démarrage ; aucune commande d’appareil ne sera envoyée.'],
 'review_unavailable':['Die Zuordnungsübersicht konnte nicht angezeigt werden. Speichern bleibt gesperrt. Seite neu laden und die Änderung erneut prüfen.','Le résumé de l’affectation n’a pas pu être affiché. L’enregistrement reste bloqué. Rechargez la page et vérifiez à nouveau la modification.'],
 'setup_title':['Einrichtung und Verbindungen','Configuration et connexions'],
 'setup_dovit_label':['Dovit-Anlage','Installation Dovit'],
 'setup_mqtt_label':['Nachrichtenverbindung zu HA (MQTT)','Liaison de messages vers HA (MQTT)'],
 'setup_devices_label':['Gerätezuordnungen','Affectations des appareils'],
 'setup_publish_label':['Geräte an HA melden','Annoncer les appareils à HA'],
 'setup_ha_label':['Übernahme in HA und Apple Home','Présence dans HA et Apple Home'],
 'setup_connected':['Verbunden','Connecté'],
 'setup_disconnected':['Nicht verbunden','Déconnecté'],
 'setup_unverified':['Nicht geprüft','Non vérifié'],
 'setup_devices_present':['Zuordnungen vorhanden','Affectations présentes'],
 'setup_devices_missing':['Noch keine bestätigte Zuordnung','Aucune affectation confirmée'],
 'setup_publish_on':['Veröffentlichung aktiviert','Publication activée'],
 'setup_publish_off':['Veröffentlichung deaktiviert','Publication désactivée'],
 'setup_ha_unverified':['Bitte in HA kontrollieren','À contrôler dans HA'],
 'setup_overview_connected':['Dovit und der Nachrichtenserver sind verbunden. Prüfe die Geräte anschließend in Home Assistant.','Dovit et le serveur de messages sont connectés. Vérifiez ensuite les appareils dans Home Assistant.'],
 'setup_overview_attention':['Gehe die Verbindungen und Einrichtung unten durch. Es werden dabei keine Einstellungen verändert oder Geräte geschaltet.','Vérifiez les connexions et la configuration ci-dessous. Aucune option ne sera modifiée et aucun appareil ne sera commandé.'],
 'setup_overview_offline':['Die Webseite erhält keine aktuellen Daten. Die Einrichtung kann gerade nicht geprüft werden.','La page ne reçoit plus de données actuelles. La configuration ne peut pas être vérifiée actuellement.'],
 'setup_overview_simulation':['Vorschau mit Beispieldaten, keine Prüfung deiner Hausanlage.','Aperçu avec données simulées, pas une vérification de votre installation.'],
 'setup_next_offline':['Nächster Schritt: Erreichbarkeit und App-Log prüfen. Alte angezeigte Werte sind keine Live-Bestätigung.','Étape suivante : vérifier l’accès et les logs de l’app. Les anciennes valeurs ne prouvent pas une connexion en direct.'],
 'setup_next_simulation':['Nächster Schritt: Die echte Bridge in HA öffnen. In dieser Vorschau werden keine Hausgeräte gesteuert.','Étape suivante : ouvrir le pont réel dans HA. Cet aperçu ne commande aucun appareil de la maison.'],
 'setup_next_dovit':['Nächster Schritt: In der App-Konfiguration Dovit-Adresse und Port prüfen. MQTT-Zugangsdaten gehören nicht in diese Felder.','Étape suivante : vérifier l’adresse et le port Dovit dans la configuration de l’app. Ces champs ne reçoivent pas les identifiants MQTT.'],
 'setup_next_mqtt':['Nächster Schritt: MQTT-Broker starten und Broker-Adresse sowie MQTT-Benutzer und Passwort in der App-Konfiguration prüfen.','Étape suivante : démarrer le broker MQTT et vérifier son adresse, son utilisateur et son mot de passe dans la configuration de l’app.'],
 'setup_next_unknown':['Nächster Schritt: Verbindungsstatus im App-Log prüfen. Fehlende Angaben werden nicht als Erfolg gewertet.','Étape suivante : vérifier les connexions dans les logs. Une information manquante ne vaut pas confirmation.'],
 'setup_next_devices':['Nächster Schritt: Ein bekanntes, ungefährliches Gerät vor Ort betätigen und das passende Signal zuordnen. Eine verlorene Einrichtung stattdessen aus einer Sicherung wiederherstellen.','Étape suivante : actionner sur place un appareil connu sans danger et affecter son signal. Pour une configuration perdue, restaurer plutôt une sauvegarde.'],
 'setup_next_publish':['Nächster Schritt: Für zugeordnete Geräte publish_discovery einschalten, Optionen speichern und Bridge neu starten. Beide Discovery-Schalter aus löschen keine vorhandenen HA-Geräte.','Étape suivante : activer publish_discovery pour les appareils affectés, enregistrer puis redémarrer le pont. Désactiver les deux options ne supprime pas les appareils HA existants.'],
 'setup_next_ha':['Nächster Schritt: Unter Geräte & Dienste die MQTT-Integration und ihre Geräte prüfen. Erst danach die gewünschten Geräte in die HomeKit Bridge aufnehmen.','Étape suivante : vérifier l’intégration MQTT et ses appareils sous Appareils et services. Inclure ensuite seulement les appareils souhaités dans HomeKit Bridge.'],
 'setup_automatic_hint':['Die automatische Kandidatensuche ist aktiv. Sie kann Zuordnungen ergänzen und veröffentlicht ebenfalls an HA. Abgeleitete Geräte vor Verwendung prüfen.','La recherche automatique est active. Elle peut ajouter des affectations et publie aussi vers HA. Vérifiez les appareils déduits avant utilisation.'],
 'setup_help':['Schritt-für-Schritt-Anleitung öffnen','Ouvrir le guide pas à pas'],
 'main_title':['Deine Geräte','Vos appareils'],
 'main_subtitle':['Geräte zuordnen, prüfen und verwalten.','Affecter, tester et gérer vos appareils.'],
 'main_navigation':['Hauptbereiche','Rubriques principales'],
 'main_setup_title':['Deine Bridge einrichten','Configurer votre passerelle'],
 'main_setup_subtitle':['Verbindungen vorbereiten und für den nächsten manuellen Neustart speichern.','Préparer les connexions et enregistrer pour le prochain redémarrage manuel.'],
 'main_diagnosis_title':['Deine Bridge verstehen','Comprendre votre passerelle'],
 'main_diagnosis_subtitle':['Verbindungsstatus, Signale und technische Zuordnungen prüfen.','Vérifier les connexions, les signaux et les affectations techniques.'],
 'empty_inventory_title':['Dein erstes Gerät einrichten','Configurer votre premier appareil'],
 'empty_inventory_hint':['Noch keine Gerätezuordnung vorhanden. Halte Dovit-Adresse und Port sowie den HA-MQTT-Dienst oder eigene MQTT-Zugangsdaten bereit. Einrichtung führt dich durch die Verbindungen; die Zuordnung der Signale folgt bei den Geräten.','Aucune affectation d’appareil. Préparez l’adresse et le port Dovit, ainsi que le service MQTT HA ou vos identifiants MQTT. Configuration vous guide pour les connexions ; affectez ensuite les signaux dans Appareils.'],
 'empty_inventory_restore':['Fehlt eine frühere Einrichtung? Zuerst die vorhandene Sicherung prüfen, statt sie durch neue Zuordnungen zu ersetzen. Hier wird nichts automatisch eingerichtet oder geschaltet.','Une ancienne configuration manque ? Vérifiez d’abord sa sauvegarde au lieu de la remplacer par de nouvelles affectations. Rien n’est configuré ni commandé automatiquement ici.'],
 'empty_inventory_setup':['Einrichtung starten','Commencer la configuration'],
 'ui_signals':['Signaldetails','Détails du signal'],
 'ui_received':['Signal empfangen','Signal reçu'],
 'ui_technical':['Technische Zuordnung','Affectation technique'],
 'ui_more':['Weitere Optionen','Autres options'],
 'ui_receive_only':['Nur Statusanzeige · keine Teststeuerung','Affichage de l’état uniquement · aucune commande de test'],
 'ui_assignment_help':['Name und Gerätetyp wählen, Zuordnung prüfen. Übernahme beim nächsten Bridge-Start.','Choisissez le nom et le type, puis vérifiez l’affectation. Application au prochain démarrage du pont.'],
 'ui_edit_help':['Name ändern, prüfen und vormerken. Übernahme beim nächsten Bridge-Start.','Modifiez le nom, vérifiez et préparez. Application au prochain démarrage du pont.'],
 'ui_review':['Prüfen und bestätigen','Vérifier et confirmer'],
 'ui_discovery_tools':['Beobachtung und Diagnose','Observation et diagnostic'],
 'control_tracking_lost':['Die Bridge wurde neu gestartet. Die Rückmeldung zu diesem Befehl kann nicht weiter verfolgt werden. Bitte den Gerätestatus prüfen.','Le pont a redémarré. Le suivi de cette commande est interrompu. Vérifiez l’état de l’appareil.'],
 'control_api_offline':['Verbindung zur Bridge unterbrochen. Tests sind wieder verfügbar, sobald die Verbindung steht.','Connexion au pont interrompue. Les tests seront disponibles après reconnexion.'],
 'control_dovit_offline':['Dovit ist nicht verbunden. Bitte warten, bis die Verbindung wiederhergestellt ist.','Dovit est déconnecté. Attendez le rétablissement de la connexion.'],
 'control_dialog_stale':['Die Bridge oder die Testeinstellungen haben sich geändert. Bitte dieses Fenster schließen und den Test erneut öffnen.','Le pont ou les paramètres de test ont changé. Fermez cette fenêtre et ouvrez à nouveau le test.'],
 'state_last_reported':['Zuletzt gemeldet','Dernier état reçu'],
 'state_received_at':['Empfangen: {time}','Reçu : {time}'],
 'state_received_unknown':['Empfangszeit unbekannt','Heure de réception inconnue'],
 'state_received_archive':['Archivierter Empfang: {time}','Réception archivée : {time}'],
 'state_light_on':['Eingeschaltet','Allumé'],
 'state_light_off':['Ausgeschaltet','Éteint'],
 'state_motion_on':['Bewegung erkannt','Mouvement détecté'],
 'state_motion_off':['Keine Bewegung','Aucun mouvement'],
 'state_contact_open':['Kontakt offen','Contact ouvert'],
 'state_contact_closed':['Kontakt geschlossen','Contact fermé'],
 'state_cover_opening':['Fährt hoch','Montée en cours'],
 'state_cover_closing':['Fährt herunter','Descente en cours'],
 'state_cover_stopped':['Gestoppt · keine Positionsmeldung','Arrêté · sans indication de position'],
 'state_current':['Ist-Temperatur','Température mesurée'],
 'state_target':['Soll-Temperatur','Température de consigne'],
 'state_mode_heat':['Heizmodus: Heizen','Mode : chauffage'],
 'state_mode_off':['Heizmodus: Aus','Mode : arrêt'],
 'view_graphic':['Geräteübersicht','Vue des appareils'],
 'view_json':['Erweitert · JSON','Avancé · JSON'],
 'json_tools':['Werkzeuge','Outils'],
 'json_return_devices':['Zurück zu den Geräten','Retour aux appareils'],
 'json_details':['Technische Änderungsdetails','Détails techniques des modifications'],
 'json_review_title':['Änderungen prüfen','Vérifier les modifications'],
 'json_apply':['Für Neustart vormerken','Préparer pour le redémarrage'],
 'json_workflow':['Bearbeiten → Prüfen → Vormerken','Modifier → Vérifier → Préparer'],
 'json_hint':['Die aktive Gerätedatei als Text. Wie im grafischen Editor: prüfen, bestätigen und beim nächsten Bridge-Start übernehmen. Ein Backup wird davor erstellt. Alarm-Zuordnungen, interne Felder und Kalibrierungsdaten bleiben geschützt.','Le fichier actif sous forme de texte. Comme dans l’éditeur graphique : vérifier, confirmer, puis appliquer au prochain démarrage après sauvegarde. Alarmes, champs internes et calibration restent protégés.'],
 'json_load':['Aktive Datei laden','Charger le fichier actif'],
 'json_format':['Formatieren','Formater'],
 'json_loaded':['Aktive Datei geladen. Die grafische Ansicht zeigt weiterhin die laufende Konfiguration.','Fichier actif chargé. La vue graphique montre la configuration en cours.'],
 'json_dirty':['Lokaler Textentwurf, noch nicht gespeichert.','Brouillon local, pas encore enregistré.'],
 'json_valid':['Gültig. Änderungen unten prüfen und bestätigen. Übernahme erst beim Bridge-Neustart.','Valide. Vérifiez et confirmez les changements ci-dessous. Application au redémarrage du pont.'],
 'json_discard':['Ungespeicherten Text verwerfen und die aktive Datei neu laden?','Abandonner le texte non enregistré et recharger le fichier actif ?'],
 'json_check_first':['Vor dem Formatieren bitte den Text prüfen lassen.','Vérifiez le texte avant de le formater.'],
 'json_invalid':['Ungültige Gerätestruktur, ID oder Endpunktkonfiguration.','Structure, ID ou configuration de point de données invalide.'],
 'json_size':['JSON muss Text sein und darf maximal 256 KiB groß sein.','Le JSON doit être du texte de 256 Kio maximum.'],
 'json_duplicate':['Doppelte JSON-Schlüssel sind nicht erlaubt.','Les clés JSON en double sont interdites.'],
 'json_finite':['Nicht endliche Zahlen sind nicht erlaubt.','Les nombres non finis sont interdits.'],
 'json_protected':['Alarm-Zuordnungen, interne Daten und zusätzliche Spezialfelder müssen unverändert bleiben. Freie Alarm-Rollen bitte grafisch zuordnen.','Conservez les alarmes, données internes et champs spéciaux. Affectez les rôles d’alarme libres dans l’éditeur graphique.'],
 'json_target_id':['Die target.id muss dem Thermostat-Schlüssel entsprechen.','target.id doit correspondre à la clé du thermostat.'],
 'control_disabled':['Rollladen-/Thermostattests deaktiviert: web_device_control in den App-Optionen aktivieren und Bridge neu starten.','Tests volets/thermostats désactivés : activez web_device_control dans les options puis redémarrez le pont.'],
 'control_invalid':['Ungültiger Testbefehl oder fehlende Zuordnung.','Commande de test invalide ou affectation manquante.'],
 'control_temperature':['Sollwert muss innerhalb der Gerätegrenzen liegen und zur konfigurierten Schrittweite passen.','La consigne doit respecter les limites et le pas configurés.'],
 'control_live':['Achtung: Bestätigen sendet einen echten Befehl. Keine automatische Rückstellung.','Attention : confirmer envoie une commande réelle. Aucun retour automatique.'],
 'control_cover_hint':['Vollständige Auf-/Abfahrt, keine Prozentsteuerung im Test. Vor Richtungswechsel stoppen und Rückmeldung abwarten. Stopp ist auch bei laufenden Tests verfügbar.','Course complète, sans pourcentage en mode test. Arrêtez avant de changer de direction et attendez le retour. Arrêt reste disponible pendant les tests.'],
 'control_open':['Auf','Monter'], 'control_stop':['Stopp','Arrêter'], 'control_close':['Ab','Descendre'],
 'control_heat':['Heizen','Chauffer'], 'control_off':['Aus','Arrêter le chauffage'],
 'control_temperature_label':['Solltemperatur testen (°C)','Tester la consigne (°C)'],
 'alarm_motion':['Alarm Bewegungsmelder','Alarme mouvements'],
 'alarm_contact':['Alarm Kontakte','Alarme contacts'],
 'alarm_assigned':['bereits zugeordnet','déjà affectée'],
 'alarm_role_used':['Diese Alarm-Partition oder Geräte-ID ist bereits zugeordnet.','Cette partition ou cet ID est déjà affecté.'],
 'alarm_endpoint_used':['Alarm-Endpunkte müssen eindeutig und noch frei sein.','Les points de données de l’alarme doivent être distincts et libres.'],
 'alarm_state_statetype':['Signalart für Status (Statetype)','Type de signal d’état (Statetype)'],
 'alarm_text_statetype':['Signalart für Text (Statetype)','Type de signal texte (Statetype)'],
 'alarm_trigger_statetype':['Signalart für Auslösung (Statetype)','Type de signal de déclenchement (Statetype)'],
 'alarm_command_statetype':['Signalart für Befehl (Statetype)','Type de signal de commande (Statetype)'],
 'alarm_mapping_hint':['Nur die Partition zuordnen, nicht einzelne Sensoren. Alle Statetypes anhand der Mitschnitte bestätigen. Keine Alarm-Teststeuerung. Änderung erst beim Neustart; bestehende Partitionen bleiben geschützt.','Affectez la partition, pas les capteurs individuels. Confirmez tous les statetypes avec les captures. Aucun test d’armement. Application au redémarrage ; les partitions existantes restent protégées.'],
 'clock_label':['Uhr','Horloge'],
 'clock_group':['Uhren','Horloges'],
 'clock_read_only':['Dovit-Uhr (ID 39 / ST 111): nur Anzeige des zuletzt empfangenen Werts, keine laufende Browser-Uhr. Zeitformat Stunde;Minute, ohne Datum oder Zeitzone. Keine Steuerung oder HA-Entität.','Horloge Dovit (ID 39 / ST 111) : dernière valeur reçue uniquement, pas une horloge animée du navigateur. Format heure;minute, sans date ni fuseau horaire. Aucune commande ni entité HA.'],
 'manage_device':['Gerät verwalten','Gérer l’appareil'],
 'manage_test':['Gerät testen','Tester l’appareil'],
 'manage_no_test':['Für diesen Gerätetyp ist keine Teststeuerung freigegeben.','Aucune commande de test n’est disponible pour ce type d’appareil.'],
 'manage_remove':['Zuordnung entfernen','Supprimer l’affectation'],
 'manage_remove_save':['Entfernen für nächsten Start vormerken','Préparer la suppression au prochain démarrage'],
 'manage_remove_confirm':['Ich möchte diese Zuordnung entfernen.','Je souhaite supprimer cette affectation.'],
 'manage_remove_warning':['Nur die Bridge-Zuordnung wird entfernt, nicht das physische Dovit-Gerät. Übernahme beim nächsten Bridge-Start nach Sicherung. Bei aktiver MQTT Discovery wird die HA-Entität entfernt; Automationen und HomeKit können betroffen sein. Neue Signale erscheinen als unbekannt und werden nicht automatisch erneut zugeordnet.','Seule l’affectation du pont est supprimée, pas l’appareil Dovit physique. Application au prochain démarrage après sauvegarde. Avec MQTT Discovery actif, l’entité HA est supprimée ; les automatisations et HomeKit peuvent être affectés. Les nouveaux signaux apparaissent comme inconnus sans réaffectation automatique.'],
 'light_dialog_error':['Bestätigung konnte nicht geöffnet werden. Es wurde kein Lichtbefehl gesendet. Bitte einen aktuellen Browser verwenden und die Seite neu laden.','Impossible d’ouvrir la confirmation. Aucune commande d’éclairage n’a été envoyée. Utilisez un navigateur à jour et rechargez la page.'],
 'known_devices':['Bekannte Geräte','Appareils connus'],
 'unknown_devices':['Nicht zugeordnete Signale','Signaux non affectés'],
 'unknown_filter':['Nicht zugeordnet','Non affectés'],
 'unknown_hint':['Empfangene Signale ohne Zuordnung: jeweils eine Dovit-ID mit Signalart (Statetype). Ein Gerät kann mehrere solcher Endpunkte haben; das Signal allein bestätigt noch keinen Gerätetyp.','Signaux reçus sans affectation : un ID Dovit et un type de signal (Statetype). Un appareil peut avoir plusieurs de ces points de données ; le signal seul ne confirme pas le type d’appareil.'],
 'known_empty':['Keine bekannten Geräte für diesen Filter.','Aucun appareil connu pour ce filtre.'],
 'unknown_empty':['Keine nicht zugeordneten Signale für diesen Filter.','Aucun signal non affecté pour ce filtre.'],
 'edit_device':['Bearbeiten','Modifier'],
 'command_statetype':['Signalart für Befehl (Statetype, kann vom Status abweichen)','Type de signal de commande (Statetype, peut différer de l’état)'],
 'edit_assign':['Gerät zuordnen','Affecter un appareil'],
 'edit_alarm_locked':['Alarm-Zuordnungen sind schreibgeschützt.','Les affectations des alarmes sont protégées.'],
 'edit_hint':['Änderungen werden erst beim nächsten Bridge-Start übernommen, nach Sicherung der Gerätekonfiguration. Keine Schaltbefehle. Ein geänderter Rollladen-Endpunkt wird vorsorglich auf Auf/Ab/Stopp ohne Prozentsteuerung gesetzt.','Les modifications seront appliquées au prochain démarrage, après sauvegarde. Aucune commande physique. Un volet dont le point de données change repasse par précaution en mode monter/descendre/arrêter, sans pourcentage.'],
 'edit_check':['Änderung prüfen','Vérifier la modification'],
 'edit_save':['Für nächsten Start vormerken','Préparer pour le prochain démarrage'],
 'edit_confirm_label':['Ich habe die neue Zuordnung geprüft.','J’ai vérifié la nouvelle affectation.'],
 'edit_identity':['ID oder Kategorie ändern: Die alte HA-Entität wird bei aktiver MQTT Discovery entfernt, eine neue angelegt. Räume und Automationen müssen eventuell angepasst werden. Ich bestätige diesen Wechsel.','Changement d’ID ou de catégorie : avec MQTT Discovery actif, l’ancienne entité HA sera supprimée et une nouvelle créée. Les pièces et automatisations peuvent nécessiter une adaptation. Je confirme.'],
 'edit_review':['Bitte den Entwurf prüfen und bestätigen. HA-Namensänderungen benötigen aktive MQTT Discovery; manuell vergebene HA/HomeKit-Namen können bestehen bleiben.','Vérifiez et confirmez la proposition. La mise à jour des noms HA nécessite MQTT Discovery actif ; les noms personnalisés dans HA/HomeKit peuvent rester inchangés.'],
 'edit_ready':['Geräteeditor bereit. Änderungen benötigen einen Bridge-Neustart.','Éditeur prêt. Les modifications nécessitent un redémarrage du pont.'],
 'edit_pending':['Eine Änderung ist vorgemerkt. Bridge neu starten, anschließend hier prüfen. Weitere Änderungen erst nach Übernahme oder Verwerfen.','Une modification est en attente. Redémarrez le pont puis vérifiez ici. Appliquez ou annulez cette modification avant d’en préparer une autre.'],
 'edit_cancel':['Vorgemerkte Änderung verwerfen','Annuler la modification en attente'],
 'edit_cancel_confirm':['Vorgemerkte Änderung verwerfen? Die aktive Konfiguration bleibt unverändert.','Annuler la modification en attente ? La configuration active restera inchangée.'],
 'edit_stale':['Die Konfiguration hat sich geändert oder das Gerät existiert nicht mehr. Dialog schließen und erneut öffnen.','La configuration a changé ou l’appareil n’existe plus. Fermez puis rouvrez le dialogue.'],
 'edit_invalid':['Ungültige Geräteänderung.','Modification d’appareil invalide.'],
 'edit_confirm':['Bitte zuerst prüfen und die erforderlichen Bestätigungen setzen.','Veuillez vérifier puis cocher les confirmations requises.'],
 'edit_disabled':['Geräteeditor in dieser Vorschau deaktiviert.','Éditeur désactivé dans cet aperçu.'],
 'edit_storage_error':['Konfiguration nicht lesbar oder nicht speicherbar. Bridge-Log prüfen.','Configuration illisible ou impossible à enregistrer. Consultez le journal du pont.'],
 'edit_uncertain':['Antwort fehlt. Seite neu laden und Vormerkung prüfen, bevor du erneut speicherst.','Réponse absente. Rechargez la page et vérifiez la modification en attente avant de réessayer.'],
 'light_on':['Licht einschalten','Allumer'],
 'light_off':['Licht ausschalten','Éteindre'],
 'light_sim':['Simulation: kein echtes Gerät wird geschaltet.','Simulation : aucun appareil réel n’est commandé.'],
 'light_live':['Achtung: Dieser Befehl schaltet ein echtes Licht.','Attention : cette commande agit sur un éclairage réel.'],
 'light_confirm':['Befehl jetzt senden','Envoyer maintenant'],
 'light_requested':['Befehl angefordert','Commande demandée'],
 'classification_observed':['Beobachtet','Observé'],
 'classification_inferred':['Abgeleitet','Déduit'],
 'classification_confirmed':['Zugeordnet','Affecté'],
 'classification_observed_hint':['Signal empfangen; Gerätetyp und Zuordnung sind damit nicht bestätigt.','Signal reçu ; cela ne confirme ni le type d’appareil ni son affectation.'],
 'classification_inferred_hint':['Einordnung aus Signalen abgeleitet; noch keine bestätigte Zuordnung.','Classification déduite des signaux ; affectation non encore confirmée.'],
 'classification_confirmed_hint':['In der Gerätedatei zugeordnet; kein Nachweis der physischen Identität oder einer Befehlsausführung.','Affecté dans le fichier des appareils ; ne prouve ni l’identité physique ni l’exécution d’une commande.'],
 'simulation_requested':['Simulation angefordert; kein reales Gerät wird geschaltet.','Simulation demandée ; aucun appareil réel n’est commandé.'],
 'simulation_transmitted':['Simulierte Anfrage verarbeitet; kein realer Befehl gesendet.','Requête simulée traitée ; aucune commande réelle envoyée.'],
 'simulation_observed':['Simuliertes Ergebnis; kein realer Gerätestatus bestätigt.','Résultat simulé ; aucun état réel d’appareil confirmé.'],
 'simulation_failed':['Simulation fehlgeschlagen; kein realer Befehl gesendet.','Échec de simulation ; aucune commande réelle envoyée.'],
 'simulation_timeout':['Simulation: Zeitfenster abgelaufen; kein reales Gerät geschaltet.','Simulation : délai dépassé ; aucun appareil réel commandé.'],
 'simulation_uncertain':['Antwort der Simulation fehlt; kein realer Gerätestatus bestätigt.','Réponse de simulation absente ; aucun état réel d’appareil confirmé.'],
 'light_transmitted':['Befehl gesendet; Ausführung unbestätigt. Warte auf passenden Status.','Commande envoyée ; exécution non confirmée. En attente d’un état correspondant.'],
 'light_observed':['Passender Status empfangen (keine eindeutige Ausführungsquittung)','État correspondant reçu (pas un acquittement certain)'],
 'light_failed':['Nicht gesendet oder Übertragung unbestätigt; kein erneuter Versuch','Non envoyée ou transmission incertaine ; aucun nouvel essai'],
 'light_timeout':['Zeitfenster abgelaufen; Ausführung unbestätigt','Délai dépassé ; exécution non confirmée'],
 'light_invalid':['Ungültiger oder unbestätigter Lichtbefehl','Commande invalide ou non confirmée'],
 'light_unknown':['Kein zugeordnetes Licht','Aucun éclairage affecté'],
 'light_busy':['Ein Befehl wartet noch auf Rückmeldung. Bitte warten.','Une commande attend un état. Veuillez patienter.'],
 'light_limit':['Sitzungslimit erreicht. Keine weiteren Webbefehle.','Limite de session atteinte. Commandes web bloquées.'],
 'light_disconnected':['Dovit nicht verbunden. Befehl verworfen.','Dovit déconnecté. Commande rejetée.'],
 'light_disabled':['Lichtsteuerung ist deaktiviert','Commande des éclairages désactivée'],
 'light_uncertain':['Antwort fehlt. Status prüfen; nicht automatisch erneut senden.','Réponse absente. Vérifiez l’état ; ne renvoyez pas automatiquement.'],
 'help_title':['Handbücher','Guides'],
 'help_select':['Handbuch auswählen','Choisir un guide'],
 'help_de':['Benutzerhandbuch · Deutsch','Guide utilisateur · Allemand'],
 'help_fr':['Benutzerhandbuch · Französisch','Guide utilisateur · Français'],
 'help_dev':['Entwicklerhandbuch · Deutsch','Guide développeur · Allemand'],
 'help_contents':['Inhalt','Sommaire'],
 'help_loading':['Handbuch wird geladen …','Chargement du guide…'],
 'help_error':['Handbuch nicht erreichbar. Bitte erneut öffnen.','Guide inaccessible. Veuillez le rouvrir.'],
 'help_notice':['Handbücher dieses lokalen Entwicklungsstands. Neue Funktionen sind nicht automatisch bereits auf HA installiert.','Guides de ce développement local. Les nouvelles fonctions ne sont pas automatiquement déjà installées sur HA.'],
 'Dovit Beobachter':['D2HA Bridge','D2HA Bridge'],
 'Verbinde ...':['Verbindung wird hergestellt …','Connexion en cours…'],
 'DEIN HAUS. SICHTBAR GEMACHT.':['DEIN HAUS. SICHTBAR GEMACHT.','VOTRE MAISON. EN UN COUP D’ŒIL.'],
 'Was passiert gerade?':['Was passiert gerade?','Que se passe-t-il ?'],
 'Schalter betaetigen. Signal entdecken. Zusammenhaenge erkennen.':['Schalter betätigen. Signal entdecken. Zusammenhänge erkennen.','Actionnez un interrupteur. Repérez le signal. Identifiez les liens.'],
 'Nur beobachten. Diese Oberflaeche sendet keine Schaltbefehle.':['Nur beobachten. Diese Oberfläche sendet keine Schaltbefehle.','Observation uniquement. Cette interface n’envoie aucune commande aux appareils.'],
 'Filter':['Filter','Filtres'], 'Geraete suchen':['Geräte suchen','Rechercher un appareil'],
 'Name oder Dovit-ID':['Name oder Dovit-ID','Nom ou ID Dovit'], 'Kategorie':['Kategorie','Catégorie'],
 'Alle Kategorien':['Alle Kategorien','Toutes les catégories'], 'Lichter':['Lichter','Éclairages'],
 'Rolllaeden':['Rollläden','Volets'], 'Thermostate':['Thermostate','Thermostats'],
 'Bewegungsmelder':['Bewegungsmelder','Détecteurs de mouvement'], 'Kontakte':['Kontakte','Contacts'],
 'Alarm':['Alarm','Alarme'], 'Unbekannt':['Unbekannt','Inconnu'], 'Licht':['Licht','Éclairage'],
 'Rollladen':['Rollladen','Volet'], 'Thermostat':['Thermostat','Thermostat'], 'Kontakt':['Kontakt','Contact'],
 'Beobachtung starten':['Beobachtung starten','Démarrer l’observation'],
 'Beobachtung beenden':['Beobachtung beenden','Terminer l’observation'],
 'Wiederholungen anzeigen':['Wiederholungen anzeigen','Afficher les répétitions'],
 'Alle empfangenen Meldungen seit Bridge-Start. Zeitangaben in deiner Browser-Zeitzone.':['Meldungen im begrenzten Verlauf seit Bridge-Start. Zeiten in deiner Browser-Zeitzone.','Messages de l’historique limité depuis le démarrage. Heures dans le fuseau du navigateur.'],
 'Alle Meldungen im begrenzten Verlauf seit Bridge-Start.':['Alle Meldungen im begrenzten Verlauf seit Bridge-Start.','Tous les messages de l’historique limité depuis le démarrage.'],
 'Beobachtung aktiv: nur neue Meldungen ab jetzt. Keine physische Steuerung.':['Beobachtung aktiv: nur neue Meldungen ab jetzt. Keine Gerätesteuerung.','Observation active : nouveaux messages uniquement. Aucune commande aux appareils.'],
 'Geraete & Signale':['Geräte & Signale','Appareils et signaux'], 'Live-Ereignisse':['Live-Ereignisse','Événements en direct'],
 'NEUESTE ZUERST / MAX. 500':['NEUESTE ZUERST / MAX. 500','LES PLUS RÉCENTS D’ABORD / MAX. 500'],
 'Erstmeldung ist kein bestaetigter Zustandswechsel. Quelle (Schalter/App/Automation) unbekannt.':['Eine Erstmeldung ist kein bestätigter Zustandswechsel. Quelle (Schalter/App/Automation) unbekannt.','Un premier message ne confirme pas un changement. Origine inconnue : interrupteur, application ou automatisation.'],
 'Unbekannte Signale gespeichert.':['Unbekannte Signale gespeichert.','Signaux inconnus enregistrés.'],
 'Archiv bereit; Speicherung alle 5 Sekunden.':['Archiv bereit; Speicherung alle 5 Sekunden.','Archive prête ; enregistrement toutes les 5 secondes.'],
 'Archiv beschaedigt oder nicht lesbar: Original erhalten, Speicherung gesperrt.':['Archiv beschädigt oder nicht lesbar: Original erhalten, Speicherung gesperrt.','Archive endommagée ou illisible : original préservé, enregistrement bloqué.'],
 'Speicherfehler: Signale aktuell nur im Arbeitsspeicher.':['Speicherfehler: Signale aktuell nur im Arbeitsspeicher.','Erreur d’enregistrement : signaux conservés uniquement en mémoire.'],
 'Vorschau: keine dauerhafte Speicherung.':['Vorschau: keine dauerhafte Speicherung.','Aperçu : aucun enregistrement permanent.'],
 'Live · Dovit verbunden':['Live · Dovit verbunden','En direct · Dovit connecté'],
 'Oberflaeche erreichbar · Dovit nicht verbunden':['Oberfläche erreichbar · Dovit nicht verbunden','Interface accessible · Dovit déconnecté'],
 'Live · Aktualisierung alle 1 s':['Live · Aktualisierung jede Sekunde','En direct · Actualisation chaque seconde'],
 'Verbindung unterbrochen · Werte eventuell veraltet':['Verbindung unterbrochen · Werte eventuell veraltet','Connexion interrompue · Valeurs potentiellement périmées'],
 'Noch keine Meldung seit Bridge-Start.':['Noch keine Meldung seit Bridge-Start.','Aucun message depuis le démarrage.'],
 'Archiviert: seit diesem Start noch nicht empfangen.':['Archiviert: seit diesem Start noch nicht empfangen.','Archivé : aucun message reçu depuis ce démarrage.'],
 'Zuordnung entwerfen':['Zuordnung entwerfen','Préparer une affectation'],
 'Keine passenden Signale. Betaetige einen Schalter oder aendere den Filter.':['Keine passenden Signale. Betätige einen Schalter oder ändere den Filter.','Aucun signal correspondant. Actionnez un interrupteur ou modifiez le filtre.'],
 'Aenderung':['Änderung','Changement'], 'Erstmeldung':['Erstmeldung','Premier message'], 'Wiederholt':['Wiederholt','Répétition'],
 'Bridge wurde neu gestartet. Beobachtung bitte erneut starten.':['Bridge wurde neu gestartet. Beobachtung bitte erneut starten.','La passerelle a redémarré. Relancez l’observation.'],
 'Verlauf durch Neustart zurueckgesetzt.':['Verlauf durch Neustart zurückgesetzt.','Historique réinitialisé après redémarrage.'],
 'Verlaufsluecke: mehr Ereignisse als der Puffer speichern konnte.':['Verlaufslücke: mehr Ereignisse als der Puffer speichern konnte.','Historique incomplet : capacité du tampon dépassée.'],
 'Signal zuordnen':['Signal zuordnen','Affecter un signal'],
 'Nur Entwurf: keine Aktivierung, keine Schaltbefehle. Bestehende Zuordnungen werden nicht ersetzt.':['Nur Entwurf: keine Aktivierung, keine Schaltbefehle. Bestehende Zuordnungen werden nicht ersetzt.','Brouillon uniquement : aucune activation ni commande. Les affectations existantes ne sont pas remplacées.'],
 'Entwurf pruefen':['Entwurf prüfen','Vérifier le brouillon'], 'Entwurf speichern':['Entwurf speichern','Enregistrer le brouillon'],
 'Schliessen':['Schließen','Fermer'], 'Geraetename':['Gerätename','Nom de l’appareil'],
 'Sollwert-ID':['Sollwert-ID','ID de consigne'], 'Geraete-ID':['Geräte-ID','ID de l’appareil'], 'Statetype':['Signalart (Statetype)','Type de signal (Statetype)'],
 'Kontaktart':['Kontaktart','Type de contact'], 'Tuer':['Tür','Porte'], 'Fenster':['Fenster','Fenêtre'], 'Garagentor':['Garagentor','Porte de garage'],
 'Ist-Temperatur ID':['Ist-Temperatur-ID','ID de température mesurée'], 'Ist-Temperatur Statetype':['Signalart für Ist-Temperatur (Statetype)','Type de signal de température mesurée (Statetype)'],
 'Heizmodus ID':['Heizmodus-ID','ID du mode chauffage'], 'Heizmodus Statetype':['Signalart für Heizmodus (Statetype)','Type de signal du mode chauffage (Statetype)'],
 'Minimum Celsius':['Minimum Celsius','Minimum en Celsius'], 'Maximum Celsius':['Maximum Celsius','Maximum en Celsius'],
 'Sollwert-Schritt':['Sollwert-Schritt','Pas de consigne'],
 'Legacy: 1=Auf, 2=Ab, 0=Stopp. Statetype wird auch fuer Befehle verwendet. Keine Prozentkalibrierung.':['Legacy: 1=Auf, 2=Ab, 0=Stopp. Statetype wird auch für Befehle verwendet. Keine Prozentkalibrierung.','Mode classique : 1=monter, 2=descendre, 0=arrêter. Le statetype sert aussi aux commandes. Aucun calibrage en pourcentage.'],
 'Nur Heizen/Aus: Modus 1/0. IDs und Statetypes anhand der Mitschnitte bestaetigen.':['Nur Heizen/Aus: Modus 1/0. IDs und Statetypes anhand der Mitschnitte bestätigen.','Chauffage/arrêt uniquement : mode 1/0. Confirmez les ID et statetypes avec les captures.'],
 'Bestehende Bridge-Semantik: Werte >= 0.5 sind EIN/aktiv, kleinere Werte AUS/inaktiv. Keine frei konfigurierbare Invertierung.':['Bestehende Bridge-Semantik: Werte >= 0,5 sind EIN/aktiv, kleinere Werte AUS/inaktiv. Keine frei konfigurierbare Invertierung.','Logique existante : valeurs >= 0,5 = actif, valeurs inférieures = inactif. Inversion non configurable.'],
 'Geprueft. Speichern legt nur eine separate Entwurfsdatei an.':['Geprüft. Speichern legt nur eine separate Entwurfsdatei an.','Vérifié. L’enregistrement crée uniquement un fichier de brouillon séparé.'],
 'Geprueft. In der Testvorschau ist Speichern deaktiviert.':['Geprüft. In der Testvorschau ist Speichern deaktiviert.','Vérifié. L’enregistrement est désactivé dans cet aperçu.'],
 'Anfrage fehlgeschlagen':['Anfrage fehlgeschlagen','Échec de la requête'],
 'Ungueltiger Entwurf':['Ungültiger Entwurf','Brouillon invalide'], 'Ungueltige Anfrage':['Ungültige Anfrage','Requête invalide'],
 'Kategorie nicht unterstuetzt; Alarm bleibt gesperrt':['Kategorie nicht unterstützt; Alarm bleibt gesperrt','Catégorie non prise en charge ; modification de l’alarme interdite'],
 'Name erforderlich, maximal 80 Zeichen':['Name erforderlich, maximal 80 Zeichen','Nom obligatoire, 80 caractères maximum'],
 'Kontaktart erforderlich':['Kontaktart erforderlich','Type de contact obligatoire'],
 'Temperaturgrenzen oder Schrittweite ungueltig':['Temperaturgrenzen oder Schrittweite ungültig','Limites de température ou pas invalides'],
 'Endpunkte duerfen nicht mehrfach verwendet werden':['Endpunkte dürfen nicht mehrfach verwendet werden','Les points de données doivent être distincts'],
 'Geraete-ID in dieser Kategorie bereits vorhanden':['Geräte-ID in dieser Kategorie bereits vorhanden','ID déjà présent dans cette catégorie'],
 'Vorschau: Speichern deaktiviert':['Vorschau: Speichern deaktiviert','Aperçu : enregistrement désactivé'],
 'Entwurf konnte nicht gespeichert werden':['Entwurf konnte nicht gespeichert werden','Impossible d’enregistrer le brouillon'],
 'request_error':['Anfrage fehlgeschlagen oder Zeitüberschreitung. Bitte erneut prüfen.','Échec de la requête ou délai dépassé. Vérifiez à nouveau.']
};
Object.assign(messages,{
 'nav_devices':['Geräte','Appareils'], 'nav_setup':['Einrichtung','Configuration'], 'nav_diagnosis':['Diagnose','Diagnostic'],
 'wizard_title':['In vier Schritten einrichten','Configurer en quatre étapes'],
 'wizard_hint':['Weiter bleibt lokal. Speichern gilt erst beim nächsten manuellen Neustart. Keine Verbindungstests, Schaltbefehle oder automatischen Neustarts.','Suivant reste local. Enregistrer prend effet au prochain redémarrage manuel seulement. Aucun test de connexion, commande ou redémarrage automatique.'],
 'wizard_dovit':['1 · Dovit','1 · Dovit'], 'wizard_mqtt':['2 · MQTT','2 · MQTT'],
 'wizard_mappings':['3 · Zuordnungen','3 · Affectations'], 'wizard_publication':['4 · Veröffentlichung','4 · Publication'],
 'wizard_host':['Host / IP-Adresse','Hôte / adresse IP'], 'wizard_port':['Port','Port'],
 'wizard_mode':['MQTT-Verbindung','Connexion MQTT'], 'wizard_supervisor':['Home-Assistant-MQTT-Dienst (automatisch)','Service MQTT de Home Assistant (automatique)'],
 'wizard_manual':['Manuell','Manuelle'],
 'wizard_supervisor_hint':['Automatisch übernimmt den MQTT-Dienst von Home Assistant über den Supervisor, erst nach deinem manuellen Neustart. Außerhalb von HA oder ohne diesen Dienst: manuell konfigurieren.','Automatique utilise le service MQTT de Home Assistant via le Supervisor, après votre redémarrage manuel seulement. Hors de HA ou sans ce service : configurez manuellement.'],
 'wizard_user':['Benutzername','Utilisateur'], 'wizard_password':['Neues Passwort (optional)','Nouveau mot de passe (facultatif)'],
 'wizard_password_hint':['Leer lassen behält das gespeicherte Passwort. Es wird niemals angezeigt.','Laisser vide conserve le mot de passe enregistré. Il ne sera jamais affiché.'],
 'wizard_password_set':['Ein Passwort ist gespeichert.','Un mot de passe est enregistré.'], 'wizard_password_unset':['Kein Passwort gespeichert.','Aucun mot de passe enregistré.'],
 'wizard_tls':['TLS verwenden','Utiliser TLS'], 'wizard_protocol':['MQTT-Protokoll','Protocole MQTT'],
 'wizard_mappings_hint':['Geräte und Zuordnungen separat prüfen. Der Einrichtungsentwurf bleibt beim Wechsel erhalten.','Vérifiez les appareils et affectations séparément. Le brouillon de configuration est conservé lors du changement de vue.'],
 'wizard_go_devices':['Zu den Geräten','Voir les appareils'], 'wizard_publish':['Zugeordnete Geräte an Home Assistant melden (publish_discovery)','Annoncer les appareils affectés à Home Assistant (publish_discovery)'],
 'wizard_publish_hint':['Wichtig: enable_discovery veröffentlicht ebenfalls, auch wenn publish_discovery ausgeschaltet ist. Die bestehende Option enable_discovery bleibt unverändert. Diese Auswahl bestätigt weder die aktuelle Veröffentlichung noch die Annahme durch Home Assistant.','Important : enable_discovery publie également, même si publish_discovery est désactivé. L’option existante enable_discovery reste inchangée. Ce choix ne confirme ni la publication actuelle ni la réception par Home Assistant.'],
 'wizard_automatic_setting':['Automatische Suche mit Veröffentlichung (enable_discovery, hier unverändert)','Recherche automatique avec publication (enable_discovery, inchangée ici)'],
 'wizard_automatic_unknown':['Nicht gelesen','Non lu'],
 'wizard_publication_result':['Geplante Veröffentlichung nach manuellem Neustart','Publication prévue après redémarrage manuel'],
 'wizard_publication_planned':['Vorgesehen, sofern die Verbindung gelingt; kein Nachweis der Übernahme.','Prévue si la connexion réussit ; aucune preuve de réception.'],
 'wizard_publication_off':['Mit diesen Einstellungen nicht vorgesehen. Vorhandene HA-Geräte werden dadurch nicht gelöscht.','Non prévue avec ces paramètres. Cela ne supprime pas les appareils HA existants.'],
 'wizard_publication_unknown':['Nicht bestimmbar: automatische Suche wurde nicht gelesen.','Indéterminée : la recherche automatique n’a pas été lue.'],
 'wizard_ha_result':['Übernahme durch Home Assistant (hier unbestätigt)','Réception par Home Assistant (non confirmée ici)'],
 'wizard_current_title':['Aktuelle Verbindung · nur lesen','Connexion actuelle · lecture seule'],
 'wizard_current_details':['Was dieser Status bedeutet','Ce que cet état signifie'],
 'wizard_current_hint':['Diese Rückmeldung beschreibt die laufende Bridge, nicht deine ungespeicherten oder vorgemerkten Eingaben. Weiter prüft Pflichtfelder nur lokal und sendet keine Anfrage.','Ce retour décrit la passerelle en cours, pas vos saisies non enregistrées ou en attente. Suivant vérifie les champs obligatoires localement, sans envoyer de requête.'],
 'wizard_confirm':['Ich bestätige diese Einstellungen für den nächsten Neustart. Jetzt keine Aktivierung.','Je confirme ces paramètres pour le prochain redémarrage. Aucune activation maintenant.'],
 'wizard_back':['Zurück','Précédent'], 'wizard_next':['Weiter','Suivant'], 'wizard_save':['Für nächsten Neustart speichern','Enregistrer pour le prochain redémarrage'],
 'wizard_reload':['Einstellungen neu lesen','Relire les paramètres'], 'wizard_yes':['Ja','Oui'], 'wizard_no':['Nein','Non'],
 'wizard_loaded':['Einstellungen geladen · lokaler Entwurf.','Paramètres chargés · brouillon local.'],
 'wizard_draft':['Lokaler Entwurf, noch nicht gespeichert.','Brouillon local, pas encore enregistré.'],
 'wizard_pending':['Gespeichert und vorgemerkt. Erst beim nächsten manuellen Neustart aktiv; kein Neustart ausgelöst.','Enregistré et en attente. Actif au prochain redémarrage manuel seulement ; aucun redémarrage déclenché.'],
 'wizard_simulation':['Simulation: keine reale Dovit-/MQTT-Verbindung oder HA-Veröffentlichung bestätigt. Speichern betrifft nur die isolierte Testkonfiguration.','Simulation : aucune connexion Dovit/MQTT réelle ni publication HA confirmée. Enregistrer concerne uniquement la configuration de test isolée.'],
 'wizard_discard':['Lokalen Einrichtungsentwurf verwerfen und Einstellungen neu lesen?','Abandonner le brouillon local et relire les paramètres ?'],
 'wizard_error':['Einrichtung nicht lesbar oder Anfrage fehlgeschlagen. Einstellungen neu lesen und Verbindung prüfen.','Configuration illisible ou requête échouée. Relisez les paramètres et vérifiez la connexion.'],
 'wizard_uncertain':['Speicherergebnis unbekannt. Vor einem weiteren Speichern Einstellungen neu lesen. Passwort bei Bedarf erneut eingeben.','Résultat de l’enregistrement inconnu. Relisez les paramètres avant de réessayer. Saisissez à nouveau le mot de passe si nécessaire.'],
 'wizard_conflict':['Einstellungen wurden inzwischen geändert. Neu lesen und Entwurf erneut prüfen.','Les paramètres ont changé entre-temps. Relisez et vérifiez le brouillon.'],
 'wizard_invalid':['Einstellungen ungültig. Host, Port und MQTT-Auswahl prüfen; danach erneut bestätigen.','Paramètres invalides. Vérifiez l’hôte, le port et le choix MQTT, puis confirmez à nouveau.'],
 'wizard_invalid_host':['Host ungültig. Dovit- und MQTT-Host prüfen: nur Hostname oder IP-Adresse, keine URL oder Leerzeichen.','Hôte invalide. Vérifiez les hôtes Dovit et MQTT : nom d’hôte ou adresse IP uniquement, sans URL ni espace.'],
 'wizard_invalid_port':['Port ungültig. Dovit- und MQTT-Port müssen ganze Zahlen von 1 bis 65535 sein.','Port invalide. Les ports Dovit et MQTT doivent être des entiers de 1 à 65535.'],
 'wizard_storage_error':['Einrichtungsspeicher nicht lesbar oder beschädigt. Original erhalten; Speicher und Wiederherstellung prüfen.','Stockage de configuration illisible ou endommagé. Conservez l’original ; vérifiez le stockage et la restauration.'],
 'setup_storage_error':['Einrichtungsspeicher nicht lesbar oder beschädigt. Original erhalten; Speicher und Wiederherstellung prüfen.','Stockage de configuration illisible ou endommagé. Conservez l’original ; vérifiez le stockage et la restauration.'],
 'wizard_storage_blocked':['Die gespeicherte Einrichtungsdatei ist nicht lesbar oder zu groß, um sie sicher zu sichern. Angezeigt werden nur die Basiseinstellungen; gespeicherte Zugangsdaten sind unbekannt. Speichern ist gesperrt. Originaldatei erhalten und Zugriffsrechte beziehungsweise Dateigröße außerhalb dieser Oberfläche klären, danach die Bridge selbst neu starten. Beim nächsten Bridge-Start verhindert dieser Speicherfehler Dovit- und MQTT-Verbindungen.','Le fichier de configuration enregistré est illisible ou trop volumineux pour être sauvegardé en sécurité. Seuls les paramètres de base sont affichés ; les identifiants enregistrés sont inconnus. L’enregistrement est bloqué. Conservez l’original et corrigez les droits d’accès ou la taille du fichier hors de cette interface, puis redémarrez vous-même la passerelle. Au prochain démarrage, cette erreur de stockage empêche les connexions Dovit et MQTT.'],
 'wizard_password_unknown':['Gespeicherter Passwortstatus nicht lesbar.','État du mot de passe enregistré illisible.'],
 'wizard_damaged_warning':['Gespeicherte Einrichtung beschädigt. Angezeigt werden die Basiseinstellungen, nicht der beschädigte Inhalt. Erst mit beiden Bestätigungen und Speichern wird die Datei nach einer Sicherung ersetzt. Keine automatische Aktivierung; erst beim nächsten manuellen Neustart.','Configuration enregistrée endommagée. Les paramètres affichés sont ceux de base, pas le contenu endommagé. Le fichier sera remplacé après sauvegarde uniquement avec les deux confirmations et Enregistrer. Aucune activation automatique ; au prochain redémarrage manuel seulement.'],
 'wizard_recovery_consent':['Ich erlaube ausdrücklich, die beschädigte Einrichtungsdatei nach einer Sicherung durch diese geprüften Einstellungen zu ersetzen.','J’autorise explicitement le remplacement du fichier de configuration endommagé, après sauvegarde, par ces paramètres vérifiés.'],
 'wizard_recovery_required':['Zusätzliche Wiederherstellungsbestätigung erforderlich. Einstellungen neu lesen, prüfen und beide Bestätigungen erneut auswählen. Nichts wird automatisch ersetzt.','Confirmation de restauration supplémentaire requise. Relisez et vérifiez les paramètres, puis cochez à nouveau les deux confirmations. Aucun remplacement automatique.'],
 'wizard_body_too_large':['Anfrage zu groß (maximal 8192 UTF-8-Bytes). Eingaben kürzen und erneut bestätigen. Nichts gesendet.','Requête trop volumineuse (8192 octets UTF-8 maximum). Réduisez les saisies et confirmez à nouveau. Rien n’a été envoyé.'],
 'wizard_disabled':['Speichern ist hier nicht verfügbar.','L’enregistrement n’est pas disponible ici.'],
 'wizard_token':['Sitzung nicht verfügbar. Verbindung prüfen und Einstellungen neu lesen.','Session indisponible. Vérifiez la connexion et relisez les paramètres.'],
 'field_dovit_host':['Dovit-Host','Hôte Dovit'], 'field_dovit_port':['Dovit-Port','Port Dovit'],
 'field_mqtt_mode':['MQTT-Modus','Mode MQTT'], 'field_mqtt_host':['MQTT-Host','Hôte MQTT'], 'field_mqtt_port':['MQTT-Port','Port MQTT'],
 'field_mqtt_user':['MQTT-Benutzer','Utilisateur MQTT'], 'field_mqtt_tls':['TLS','TLS'], 'field_mqtt_protocol':['MQTT-Protokoll','Protocole MQTT'],
 'field_publish_discovery':['Deine Auswahl: Geräte an HA melden (publish_discovery)','Votre choix : annoncer les appareils à HA (publish_discovery)'],
 'diagnosis_advanced':['Erweitert · JSON-Zuordnungen','Avancé · Affectations JSON'],
 'diagnosis_unknown':['Status unbekannt. Fehlende Angaben sind kein bestätigter Verbindungsfehler.','État inconnu. Les informations absentes ne prouvent pas un échec de connexion.'],
 'diagnosis_offline':['Oberfläche offline. Verbindung zur Bridge prüfen; keine aktuellen Statuswerte verfügbar.','Interface hors ligne. Vérifiez la connexion à la passerelle ; aucun état actuel disponible.'],
 'diagnosis_stale':['Oberfläche offline. Letzte Werte sind veraltet und bestätigen keine aktuelle Verbindung.','Interface hors ligne. Les dernières valeurs sont périmées et ne confirment aucune connexion actuelle.'],
 'diagnosis_simulation':['Simulierte Laufzeitwerte · reale Verbindung unbestätigt.','États d’exécution simulés · connexion réelle non confirmée.'],
 'diagnosis_credentials':['MQTT-Zugang prüfen. Gespeicherte Passwörter werden nicht angezeigt.','Vérifiez les identifiants MQTT. Les mots de passe enregistrés ne sont pas affichés.'],
 'diagnosis_supervisor_token':['Supervisor-Token fehlt oder ist ungültig. HA-/Add-on-Umgebung prüfen; Token niemals hier eingeben.','Jeton Supervisor absent ou invalide. Vérifiez l’environnement HA/module complémentaire ; ne saisissez jamais le jeton ici.'],
 'diagnosis_supervisor_auth':['Supervisor hat den Zugriff auf den MQTT-Dienst abgelehnt. HA-/Add-on-Berechtigungen prüfen, nicht das Broker-Passwort.','Supervisor a refusé l’accès au service MQTT. Vérifiez les autorisations HA/module complémentaire, pas le mot de passe du courtier.'],
 'diagnosis_service':['HA-MQTT-Dienst nicht erreichbar oder Zeitüberschreitung. Dienstverfügbarkeit in HA prüfen (Supervisor).','Service MQTT HA inaccessible ou délai dépassé. Vérifiez sa disponibilité dans HA (Supervisor).'],
 'diagnosis_service_response':['HA-MQTT-Dienst liefert eine ungültige oder zu große Antwort. Dienstkonfiguration prüfen (Supervisor).','Le service MQTT HA renvoie une réponse invalide ou trop volumineuse. Vérifiez sa configuration (Supervisor).'],
 'diagnosis_rejected':['MQTT-Verbindung abgelehnt. Broker-Konfiguration und MQTT-Protokoll prüfen; dies bestätigt keinen Passwortfehler.','Connexion MQTT refusée. Vérifiez la configuration du courtier et le protocole MQTT ; cela ne confirme pas une erreur de mot de passe.'],
 'diagnosis_connecting':['MQTT-Verbindung wird aufgebaut. Noch keine erfolgreiche Verbindung bestätigt.','Connexion MQTT en cours. Aucune connexion réussie confirmée pour le moment.'],
 'diagnosis_stopped':['MQTT-Dienst gestoppt. Laufzeit und Konfiguration prüfen; hier wird kein Neustart ausgelöst.','Service MQTT arrêté. Vérifiez l’exécution et la configuration ; aucun redémarrage n’est déclenché ici.'],
 'diagnosis_mqtt':['MQTT getrennt. Broker, Host/Port und Zugang in Einrichtung prüfen. Kein automatischer Verbindungstest.','MQTT déconnecté. Vérifiez le courtier, l’hôte/port et les identifiants dans Configuration. Aucun test automatique.'],
 'diagnosis_supervisor':['HA-MQTT-Dienst (Supervisor) nicht verfügbar. Dienst prüfen oder manuell konfigurieren.','Service MQTT HA (Supervisor) indisponible. Vérifiez le service ou configurez manuellement.'],
 'diagnosis_configuration':['Konfigurationsfehler. Einrichtung prüfen; unbekannte Serverdetails werden nicht angezeigt.','Erreur de configuration. Vérifiez Configuration ; les détails serveur inconnus ne sont pas affichés.'],
 'diagnosis_dovit':['Dovit getrennt. Host, Port und Erreichbarkeit prüfen.','Dovit déconnecté. Vérifiez l’hôte, le port et son accessibilité.'],
 'diagnosis_publication':['MQTT verbunden, Veröffentlichung aus. Auswahl in Einrichtung prüfen; vorgemerkte Änderungen gelten erst nach Neustart.','MQTT connecté, publication désactivée. Vérifiez Configuration ; les modifications en attente ne prennent effet qu’après redémarrage.'],
 'diagnosis_ready':['MQTT verbunden und Veröffentlichung aktiv. Die Annahme durch Home Assistant ist weiterhin unbestätigt.','MQTT connecté et publication active. La réception par Home Assistant reste non confirmée.'],
 'diagnosis_mode_supervisor':['MQTT-Modus: Home-Assistant-MQTT-Dienst (automatisch)','Mode MQTT : service MQTT de Home Assistant (automatique)'], 'diagnosis_mode_manual':['MQTT-Modus: manuell','Mode MQTT : manuel'],
 'diagnosis_changed':['MQTT-Status geändert:','État MQTT modifié :']
});
Object.assign(messages, {
 "cover_diagnostics": [
  "Verbindungen und Start-Synchronisierung",
  "Connexions et synchronisation au démarrage"
 ],
 "cover_support_hint": [
  "Der Supportbericht enthält nur Version, Architektur, Verbindungsstatus und Zähler. Keine Zugangsdaten, Geräte, Alarmzustände oder Protokollmeldungen. Er wird nur heruntergeladen.",
  "Le rapport contient uniquement la version, l’architecture, les états de connexion et des compteurs. Aucun identifiant, appareil, état d’alarme ou message de protocole. Il est uniquement téléchargé."
 ],
 "cover_support_download": [
  "Supportbericht herunterladen",
  "Télécharger le rapport d’assistance"
 ],
 "cover_tools_title": [
  "Rollläden: Kalibrierung und Referenz",
  "Volets : calibrage et référence"
 ],
 "cover_measure_hint": [
  "Dieser Assistent sendet keine Fahrbefehle. Fahrzeiten vor Ort messen und Änderungen für genau einen Rollladen prüfen.",
  "Cet assistant n’envoie aucune commande de mouvement. Mesurez les durées sur place et vérifiez les modifications pour un seul volet."
 ],
 "cover_choose": [
  "Rollladen auswählen",
  "Choisir un volet"
 ],
 "cover_reload": [
  "Zuordnung neu laden",
  "Recharger la configuration"
 ],
 "cover_calibrate_title": [
  "1. Fahrzeiten prüfen",
  "1. Vérifier les durées"
 ],
 "cover_measure_steps": [
  "Mit Wandtaster oder offizieller App eine vollständige Fahrt von geschlossen nach offen und zurück messen. Getrennte Zeiten in Sekunden (1–600) eingeben. Nicht aus einer STOP-Verzögerung ableiten. 0 % = geschlossen, 100 % = offen; Zwischenwerte bleiben Zeitschätzungen.",
  "Avec le bouton mural ou l’application officielle, mesurez un trajet complet de fermé à ouvert puis le retour. Saisissez les deux durées en secondes (1–600). Ne les déduisez pas d’un délai STOP. 0 % = fermé, 100 % = ouvert ; les valeurs intermédiaires restent des estimations temporelles."
 ],
 "cover_up": [
  "Öffnungszeit (Sekunden)",
  "Durée d’ouverture (secondes)"
 ],
 "cover_down": [
  "Schließzeit (Sekunden)",
  "Durée de fermeture (secondes)"
 ],
 "cover_measured": [
  "Ich habe beide vollständigen Fahrzeiten tatsächlich gemessen.",
  "J’ai réellement mesuré les deux durées complètes."
 ],
 "cover_measured_endpoint": [
  "Endlage am Ende der Messung",
  "Position finale après la mesure"
 ],
 "cover_closed": [
  "Vollständig geschlossen (0 %)",
  "Entièrement fermé (0 %)"
 ],
 "cover_open": [
  "Vollständig geöffnet (100 %)",
  "Entièrement ouvert (100 %)"
 ],
 "cover_endpoint_seen": [
  "Ich sehe den stillstehenden Rollladen tatsächlich in dieser vollständigen Endlage.",
  "Je vois réellement le volet immobile dans cette position finale complète."
 ],
 "cover_enable": [
  "Prozentsteuerung für diesen Rollladen aktivieren",
  "Activer la commande en pourcentage pour ce volet"
 ],
 "cover_disable_hint": [
  "Ohne Aktivierung wird nur dieser Rollladen auf Auf/Ab/Stopp zurückgestellt. Vorhandene Fahrzeiten bleiben gespeichert.",
  "Sans activation, seul ce volet revient aux commandes monter/descendre/arrêter. Les durées enregistrées sont conservées."
 ],
 "cover_preview": [
  "Änderung prüfen",
  "Vérifier la modification"
 ],
 "cover_review_title": [
  "2. Vorschau bestätigen",
  "2. Confirmer l’aperçu"
 ],
 "cover_review_identity": [
  "IDs, MQTT-Themen und Gerätezuordnung bleiben erhalten.",
  "Les ID, sujets MQTT et affectations restent identiques."
 ],
 "cover_review_enabled": [
  "Prozentsteuerung für diesen Rollladen; Referenz nach Neustart erforderlich.",
  "Commande en pourcentage pour ce volet ; référence nécessaire après redémarrage."
 ],
 "cover_review_disabled": [
  "Für diesen Rollladen nur Auf/Ab/Stopp.",
  "Monter/descendre/arrêter uniquement pour ce volet."
 ],
 "cover_review_hint": [
  "Vorschau geprüft. Die Änderung ist noch nicht gespeichert.",
  "Aperçu vérifié. La modification n’est pas encore enregistrée."
 ],
 "cover_apply_confirm": [
  "Ich bestätige diese Änderung für den ausgewählten Rollladen.",
  "Je confirme cette modification pour le volet sélectionné."
 ],
 "cover_apply": [
  "Für nächsten Neustart vormerken",
  "Préparer pour le prochain redémarrage"
 ],
 "cover_pending": [
  "Änderung vorgemerkt. Bridge manuell neu starten, danach die aktuelle Endlage bestätigen. Andere vorgemerkte Geräteänderungen erst übernehmen oder in der Geräteverwaltung verwerfen.",
  "Modification en attente. Redémarrez manuellement la bridge puis confirmez la position finale actuelle. Appliquez ou annulez d’abord les autres modifications d’appareils en attente."
 ],
 "cover_reference_title": [
  "3. Aktuelle Endlage bestätigen",
  "3. Confirmer la position finale actuelle"
 ],
 "cover_reference_hint": [
  "Nach Start oder Verbindungsabbruch ist die Position unsicher. Gespeicherte Werte sind keine Messung. Erst bei verbundenem Server, empfangener Stoppmeldung und tatsächlich sichtbarer Endlage bestätigen. Das sendet keinen Fahrbefehl. Ein kalibrierter Rollladen ist in HA/Apple Home bis zur Referenz nicht verfügbar; Auf/Ab/Stopp sind weiterhin über das Dovit-System möglich.",
  "Après démarrage ou coupure, la position est incertaine. Les valeurs enregistrées ne sont pas des mesures. Confirmez uniquement lorsque le serveur est connecté, qu’un arrêt a été reçu et que la position finale est réellement visible. Aucune commande n’est envoyée. Un volet calibré est indisponible dans HA/Apple Home jusqu’à la référence ; les commandes restent accessibles via le système Dovit."
 ],
 "cover_current_endpoint": [
  "Aktuell sichtbare Endlage",
  "Position finale actuellement visible"
 ],
 "cover_reference_apply": [
  "Endlage für diese Sitzung bestätigen",
  "Confirmer la position pour cette session"
 ],
 "cover_reference_saved": [
  "Endlage bestätigt. Künftige Prozentwerte sind weiterhin Schätzungen.",
  "Position finale confirmée. Les prochains pourcentages restent des estimations."
 ],
 "cover_mode_timed": [
  "Modus: kalibrierte Zeitschätzung",
  "Mode : estimation temporelle calibrée"
 ],
 "cover_mode_legacy": [
  "Modus: Auf/Ab/Stopp ohne Prozentsteuerung",
  "Mode : monter/descendre/arrêter sans pourcentage"
 ],
 "cover_estimate": [
  "Aktuelle Zeitschätzung",
  "Estimation temporelle actuelle"
 ],
 "cover_source_confirmed_endpoint": [
  "Endlage vom Nutzer bestätigt",
  "Position finale confirmée par l’utilisateur"
 ],
 "cover_source_estimated": [
  "Aus beobachteter Fahrt geschätzt",
  "Estimée à partir du mouvement observé"
 ],
 "cover_reference_needed": [
  "Aktuelle Position unbekannt; Referenz erforderlich.",
  "Position actuelle inconnue ; référence nécessaire."
 ],
 "cover_stored": [
  "Alter gespeicherter Wert",
  "Ancienne valeur enregistrée"
 ],
 "cover_reconnects": [
  "Neuverbindungen",
  "Reconnexions"
 ],
 "cover_last_connected": [
  "Zuletzt verbunden",
  "Dernière connexion"
 ],
 "cover_last_received": [
  "Zuletzt empfangen",
  "Dernière réception"
 ],
 "cover_no_report": [
  "Noch nicht empfangen",
  "Pas encore reçu"
 ],
 "cover_alarm_sync": [
  "Alarm-Synchronisierung",
  "Synchronisation de l’alarme"
 ],
 "cover_sync_requested": [
  "Start-Abfrage gesendet",
  "Requête initiale envoyée"
 ],
 "cover_sync_not_requested": [
  "Start-Abfrage nicht gesendet",
  "Requête initiale non envoyée"
 ],
 "cover_missing": [
  "Fehlende Partitionsantworten",
  "Réponses de partitions manquantes"
 ],
 "cover_alarm_fresh": [
  "Frische Alarmdaten vorhanden",
  "Données d’alarme fraîches disponibles"
 ],
 "cover_alarm_waiting": [
  "Alarmdaten noch nicht vollständig verfügbar",
  "Données d’alarme encore incomplètes"
 ],
 "cover_alarm_none": [
  "Keine Alarmzuordnung",
  "Aucune alarme configurée"
 ],
 "cover_no_diagnostics": [
  "Diagnose noch nicht verfügbar.",
  "Diagnostic pas encore disponible."
 ],
 "cover_tools_unavailable": [
  "Funktion nicht verfügbar. Verbindung und aktive Zuordnung prüfen.",
  "Fonction indisponible. Vérifiez la connexion et la configuration active."
 ],
 "cover_calibration_invalid": [
  "Gültigen bestehenden Rollladen auswählen.",
  "Choisissez un volet existant valide."
 ],
 "cover_calibration_confirm": [
  "Messung und tatsächlich sichtbare Endlage bestätigen.",
  "Confirmez la mesure et la position finale réellement visible."
 ],
 "cover_calibration_time": [
  "Beide Fahrzeiten müssen endliche Zahlen zwischen 1 und 600 Sekunden sein.",
  "Les deux durées doivent être des nombres finis de 1 à 600 secondes."
 ],
 "cover_reference_confirm": [
  "Sichtbare Endlage ausdrücklich bestätigen.",
  "Confirmez explicitement la position finale visible."
 ],
 "cover_reference_invalid": [
  "Gültigen Rollladen und vollständige Endlage auswählen.",
  "Choisissez un volet valide et une position finale complète."
 ],
 "cover_reference_unavailable": [
  "Referenz nicht möglich: kalibrierter Rollladen muss verbunden und mit empfangener Stoppmeldung stillstehen.",
  "Référence impossible : le volet calibré doit être connecté et immobile avec un arrêt reçu."
 ],
 "cover_reference_stale": [
  "Zustand inzwischen geändert. Endlage erneut vor Ort prüfen.",
  "L’état a changé. Revérifiez la position finale sur place."
 ],
 "link_connected": [
  "Verbunden",
  "Connecté"
 ],
 "link_disconnected": [
  "Getrennt",
  "Déconnecté"
 ],
 "link_connecting": [
  "Verbindet",
  "Connexion en cours"
 ],
 "link_unreachable": [
  "Nicht erreichbar",
  "Inaccessible"
 ],
 "link_auth_rejected": [
  "Anmeldung abgelehnt",
  "Authentification refusée"
 ],
 "link_rejected": [
  "Abgelehnt",
  "Refusé"
 ],
 "link_stopped": [
  "Gestoppt",
  "Arrêté"
 ],
 "link_unavailable": [
  "Nicht verfügbar",
  "Indisponible"
 ],
 "link_unknown": [
  "Unbekannt",
  "Inconnu"
 ]
});
let language='de';
try { const saved=localStorage.getItem('dovit.language'); language=['de','fr'].includes(saved)?saved:(navigator.language.startsWith('fr')?'fr':'de'); } catch { language=navigator.language.startsWith('fr')?'fr':'de'; }
function t(source){
 const column=language==='fr'?1:0;
 if(messages[source])return messages[source][column];
 const patterns=[
  [/^(\d+) sichtbar$/,['$1 sichtbar','$1 affiché(s)']],
  [/^Unbekanntes Signal (\d+)$/,['Unbekanntes Signal $1','Signal inconnu $1']],
  [/^(.*) · (\d+) Meldungen$/,['$1 · $2 Meldungen','$1 · $2 messages']],
  [/^Gespeichert: (.*)\. Noch NICHT aktiv\.$/,['Gespeichert: $1. Noch NICHT aktiv.','Enregistré : $1. PAS encore actif.']],
  [/^Endpunkt (.*) ist bereits zugeordnet$/,['Endpunkt $1 ist bereits zugeordnet','Point de données $1 déjà affecté']],
  [/^(.*): nichtnegative ganze Zahl erforderlich$/,['$1: nichtnegative ganze Zahl erforderlich','$1 : entier positif ou nul obligatoire']],
  [/^(.*): endliche Zahl erforderlich$/,['$1: endliche Zahl erforderlich','$1 : nombre fini obligatoire']]
 ];
 for(const [pattern,translations] of patterns)if(pattern.test(source))return source.replace(pattern,translations[column]);
 return source;
}
function setText(element,source){element.dataset.i18n=source;element.textContent=t(source);}
function translateStatic(){
 document.documentElement.lang=language; document.title='D2HA Bridge';
 document.querySelectorAll('[data-i18n]').forEach(el=>{
  const text=Array.from(el.childNodes||(el.firstChild?[el.firstChild]:[])).find(child=>child.nodeType===Node.TEXT_NODE);
  if(text)text.nodeValue=t(el.dataset.i18n);else if(!el.children.length)el.textContent=t(el.dataset.i18n);
 });
 document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>el.placeholder=t(el.dataset.i18nPlaceholder));
 document.querySelectorAll('[data-i18n-label]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.i18nLabel)));
}
