let language='de';
try{const saved=localStorage.getItem('sessionbuch-language');if(['de','en','es'].includes(saved))language=saved}catch{}
const translations=new Map();
for(const row of `
Dashboard|Dashboard|Panel
Trade-Log|Trade log|Registro de operaciones
Tagesjournal|Daily journal|Diario de sesiones
Playbook|Playbook|Estrategias
Daten|Data|Datos
+ Trade erfassen|+ Add trade|+ Añadir operación
Trade erfassen|Add trade|Añadir operación
Trade bearbeiten|Edit trade|Editar operación
Nettoergebnis|Net P&L|Resultado neto
Trefferquote|Win rate|Tasa de aciertos
Profitfaktor|Profit factor|Factor de beneficio
Trades|Trades|Operaciones
Ergebniskurve|Cumulative P&L|Resultado acumulado
Noch keine Trades|No trades yet|Sin operaciones
Start · 0 USD|Start · 0 USD|Inicio · 0 USD
Disziplin|Discipline|Disciplina
Plan eingehalten|Followed plan|Plan respetado
Oversizing|Oversizing|Tamaño excesivo
Revenge Trading|Revenge trading|Trading de revancha
Anderer Regelverstoß|Other rule violation|Otra infracción
Unbewertet|Not reviewed|Sin evaluar
Letzte Trades|Recent trades|Últimas operaciones
Keine Trades für diese Auswahl.|No trades match these filters.|Ninguna operación coincide con estos filtros.
Auf diesem Gerät gespeichert · Sicherung und Wiederherstellung unter „Daten“|Saved on this device · Back up and restore under Data|Guardado en este dispositivo · Copias de seguridad en Datos
Alle Instrumente|All instruments|Todos los instrumentos
Gesamter Zeitraum|All time|Todo el período
Dieser Monat|This month|Este mes
Heute|Today|Hoy
Live & Backtest|Live & backtest|Real y simulación histórica
Live|Live|Real
Backtest|Backtest|Simulación histórica
Datum|Date|Fecha
Instrument|Instrument|Instrumento
Setup|Setup|Estrategia
Netto|Net P&L|Neto
Bearbeiten|Edit|Editar
Session reflektieren|Review session|Revisar sesión
Setup dokumentieren|Document setup|Documentar estrategia
Handelstag|Trading day|Día de negociación
Vorbereitung, Ausführung und Erkenntnisse|Preparation, execution and lessons|Preparación, ejecución y aprendizajes
Marktkontext, Einstieg, Stopp und Ausstieg|Market context, entry, stop and exit|Contexto, entrada, stop y salida
Notiz speichern|Save note|Guardar nota
Gespeichert|Saved|Guardado
Tagesergebnis|Daily P&L|Resultado del día
Setup-Ergebnis|Setup P&L|Resultado de la estrategia
Journal sichern|Back up journal|Copia de seguridad
Die JSON-Datei enthält alle Trades, Tagesnotizen und Playbooks. Du kannst sie auf einem anderen Gerät wieder einlesen.|The JSON file contains your trades, daily notes and playbooks. Restore it on another device.|El archivo JSON contiene tus operaciones, notas y estrategias. Puedes restaurarlo en otro dispositivo.
Sicherung herunterladen|Download backup|Descargar copia
JSON-Sicherung wiederherstellen|Restore JSON backup|Restaurar copia JSON
CSV-Import|Journal CSV import|Importar CSV del diario
Eine Zeile pro abgeschlossenem Trade. Lade die Vorlage mit einem Beispiel herunter und ersetze die Beispieldaten. Spalten und Auswahlwerte beibehalten.|One row per closed trade. Replace the sample data in the template. Keep the column names and option values as supplied.|Una fila por operación cerrada. Sustituye los datos de ejemplo de la plantilla y conserva las columnas y los valores de selección.
CSV-Vorlage laden|Download CSV template|Descargar plantilla CSV
CSV-Datei auswählen|Choose CSV file|Seleccionar archivo CSV
Modus|Mode|Modo
Einstiegszeit (Ortszeit)|Entry time (local)|Hora de entrada (local)
Richtung|Side|Dirección
Long|Long|Largo
Short|Short|Corto
Kontrakte|Contracts|Contratos
Einstieg|Entry price|Precio de entrada
Ausstieg|Exit price|Precio de salida
Gebühren gesamt (USD)|Total fees (USD)|Comisiones totales (USD)
Trade-Notiz|Trade note|Nota de la operación
Speichern|Save|Guardar
Abbrechen|Cancel|Cancelar
Löschen|Delete|Eliminar
Sonstiges|Other setup|Otra estrategia
Weitere|Custom instrument|Otro instrumento
USD je vollem Punkt und Kontrakt|USD per full point per contract|USD por punto entero y contrato
Symbol|Symbol|Símbolo
Zeitraum|Date range|Período
Kumuliertes Nettoergebnis in USD|Cumulative net P&L in USD|Resultado neto acumulado en USD
Einstieg und Ausstieg für die Berechnung eingeben.|Enter entry and exit prices to calculate P&L.|Introduce los precios de entrada y salida para calcular el resultado.
Diesen Trade löschen?|Delete this trade?|¿Eliminar esta operación?
Aktuelles Journal ersetzen?|Replace your current journal?|¿Reemplazar el diario actual?
Trades hinzufügen?|Add trades?|¿Añadir las operaciones?
Erfolgreich eingelesen.|Import successful.|Importación completada.
Ungültige Sicherung.|Invalid backup.|Copia no válida.
Ungültiger Trade in Zeile|Invalid trade on row|Operación no válida en la fila
Bitte verwende die CSV-Vorlage mit mindestens einem Trade.|Use the CSV template with at least one trade.|Usa la plantilla CSV con al menos una operación.
Der Browserspeicher konnte nicht gelesen werden.|Could not read browser storage.|No se pudo leer el almacenamiento del navegador.
Speichern fehlgeschlagen. Prüfe den freien Browserspeicher.|Save failed. Check available browser storage.|No se pudo guardar. Comprueba el espacio disponible.
Tradovate importieren|Import from Tradovate|Importar de Tradovate
In Tradovate ein Konto wählen, Account Reports öffnen und unter Performance den Zeitraum setzen. Go und danach Download Report wählen.|Select one account in Tradovate, open Account Reports, choose Performance and set the date range. Select Go and then Download Report.|Selecciona una cuenta en Tradovate, abre Account Reports, elige Performance y el período. Pulsa Go y después Download Report.
Gebühren pro Kontrakt für Ein- und Ausstieg zusammen (USD)|Round-turn fees per contract (USD)|Comisión por contrato, entrada y salida juntas (USD)
USD-Kontobericht verwenden. Zeiten bleiben in der Export-Zeitzone. Bei Gebühr 0 entspricht das Ergebnis dem Brutto-P&L im Bericht.|Use a USD account report. Times stay in the export time zone. With zero fees, the result equals the report’s gross P&L.|Usa un informe de cuenta en USD. Se conserva la zona horaria del archivo. Con comisiones cero se muestra el resultado bruto del informe.
Performance-CSV wählen|Choose Performance CSV|Seleccionar CSV de Performance
Vorschau|Preview|Vista previa
Importieren|Import|Importar
Neu|New|Nuevas
Duplikate|Duplicates|Duplicadas
Übersprungene CSV-Zeilen|Skipped CSV rows|Filas CSV omitidas
Ergebnis nach Gebühren|P&L after fees|Resultado tras comisiones
Performance-CSV erforderlich|Select a Tradovate Performance CSV.|Selecciona un CSV de Performance de Tradovate.
CSV-Format prüfen|Check CSV formatting.|Comprueba el formato CSV.
Gebühr prüfen|Check the fee amount.|Comprueba la comisión.
Datei erneut auswählen|Select the file again.|Vuelve a seleccionar el archivo.
Übersicht der ersten zehn neuen Trades|First ten new trades|Primeras diez operaciones nuevas
`.trim().split('\n')){const [key,en,es]=row.split('|');translations.set(key,{en,es})}
function tr(s){return translations.get(s)?.[language]||s}
const originals=new WeakMap();
function localize(root){
 document.documentElement.lang=language;
 const translate=s=>{
   if(/^Alle Trades · \d+$/.test(s))return ({de:'Alle Trades',en:'All trades',es:'Todas las operaciones'})[language]+s.slice(10);
   if(/^\d+ Trades · Live und Backtest$/.test(s))return s.split(' ')[0]+' '+({de:'Trades · Live und Backtest',en:'trades · Live and backtest',es:'operaciones · Real y simulación histórica'})[language];
   return tr(s);
 };
 for(const option of root.querySelectorAll('option:not([value])'))option.value=option.textContent;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
   const node=walker.currentNode,p=node.parentElement;if(!p||p.closest('script,style,textarea,#lang'))continue;
   const source=originals.get(node)??node.textContent;originals.set(node,source);
   const v=translate(source.trim());if(v!==node.textContent.trim())node.textContent=source.replace(source.trim(),()=>v);
 }
 for(const el of root.querySelectorAll('[aria-label]')){const original=el.dataset.label||el.getAttribute('aria-label');el.dataset.label=original;el.setAttribute('aria-label',tr(original))}
}
