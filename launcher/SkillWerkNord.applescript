-- SkillWerk Nord – Startprogramm
-- Startet bei Bedarf den lokalen Server (serve.py im selben Ordner wie diese App)
-- und öffnet die Anwendung im Standardbrowser.
on run
	set appPath to POSIX path of (path to me)
	set projDir to do shell script "dirname " & quoted form of appPath
	if not my laeuft() then
		-- wichtig: nur der Python-Prozess läuft im Hintergrund, alle Ein-/Ausgaben sind umgeleitet,
		-- sonst wartet AppleScript auf das Ende des Hintergrundprozesses
		do shell script "cd " & quoted form of projDir & "; /usr/bin/nohup /usr/bin/python3 serve.py > /tmp/skillwerk-nord.log 2>&1 < /dev/null &"
		repeat 30 times
			delay 0.2
			if my laeuft() then exit repeat
		end repeat
	end if
	if my laeuft() then
		open location "http://localhost:8080"
	else
		display dialog "SkillWerk Nord konnte nicht gestartet werden." & return & return & "Liegt diese App im selben Ordner wie die Datei serve.py? Ist Port 8080 frei?" & return & "Details: /tmp/skillwerk-nord.log" buttons {"OK"} default button 1 with icon caution
	end if
end run

on laeuft()
	try
		do shell script "/usr/bin/curl -s --max-time 1 http://localhost:8080/index.html | /usr/bin/grep -q 'SkillWerk Nord'"
		return true
	on error
		return false
	end try
end laeuft
