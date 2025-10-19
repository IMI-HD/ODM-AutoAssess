/**
 * SVG-Handler-Funktionen
 * Diese Datei enthält Funktionen zur Handhabung von SVG-Diagrammen.
 */

// Funktion zur Berechnung der optimalen Zoom-Ebene für ein SVG
function calculateOptimalZoom(svgElement, containerElement) {
    // SVG-Abmessungen
    const svgWidth = svgElement.viewBox.baseVal.width;
    const svgHeight = svgElement.viewBox.baseVal.height;
    
    // Container-Abmessungen
    const containerWidth = containerElement.clientWidth;
    const containerHeight = containerElement.clientHeight;
    
    // Skalierungsfaktoren berechnen
    const scaleX = containerWidth / svgWidth;
    const scaleY = containerHeight / svgHeight;
    
    // Die kleinere Skalierung wählen, um das gesamte SVG anzuzeigen
    return Math.min(scaleX, scaleY) * 0.9; // 10% Rand hinzufügen
}

// Funktion zum Hervorheben eines bestimmten Elements nach OID
function highlightElementByOid(oid) {
    // Alle Hervorhebungen zurücksetzen
    resetHighlights();
    
    // Element finden
    const element = document.querySelector(`#svg-container svg [id="${oid}"]`);
    if (element) {
        // Ursprünglichen Stil speichern
        element.dataset.originalStroke = element.getAttribute('stroke');
        element.dataset.originalStrokeWidth = element.getAttribute('stroke-width');
        
        // Hervorhebung anwenden
        element.setAttribute('stroke', 'red');
        element.setAttribute('stroke-width', '2');
        
        // Element ins Sichtfeld bringen
        const svgElement = document.querySelector('#svg-container svg');
        const panZoomInstance = svgPanZoom(svgElement);
        
        // Element-Position im SVG-Koordinatensystem
        const bbox = element.getBBox();
        const centerX = bbox.x + bbox.width / 2;
        const centerY = bbox.y + bbox.height / 2;
        
        // Zentrierung (mit Berücksichtigung des SVG-Viewports)
        panZoomInstance.pan({x: -centerX, y: -centerY});
        
        return true;
    }
    
    return false;
}

// Funktion zum Zurücksetzen aller Hervorhebungen
function resetHighlights() {
    const elements = document.querySelectorAll('#svg-container svg [data-original-stroke]');
    elements.forEach(element => {
        element.setAttribute('stroke', element.dataset.originalStroke || 'none');
        element.setAttribute('stroke-width', element.dataset.originalStrokeWidth || '1');
        
        // Gespeicherte Daten löschen
        delete element.dataset.originalStroke;
        delete element.dataset.originalStrokeWidth;
    });
}

// Funktion zur Suche nach Elementen im Diagramm
function searchDiagramElements(searchTerm) {
    if (!searchTerm) return [];
    
    searchTerm = searchTerm.toLowerCase();
    const results = [];
    
    // Nach Text in den Knoten suchen
    const nodes = document.querySelectorAll('#svg-container svg text');
    nodes.forEach(textNode => {
        const text = textNode.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            // Übergeordnetes Element (g) finden
            let parent = textNode.parentNode;
            while (parent && parent.tagName !== 'g') {
                parent = parent.parentNode;
            }
            
            if (parent && parent.id) {
                results.push({
                    id: parent.id,
                    text: textNode.textContent,
                    type: 'node'
                });
            }
        }
    });
    
    return results;
}

// Funktion zum Exportieren des SVG als PNG
function exportAsPNG() {
    const svgElement = document.querySelector('#svg-container svg');
    if (!svgElement) return null;
    
    // SVG in Canvas umwandeln
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // Größe festlegen
    const svgRect = svgElement.getBoundingClientRect();
    canvas.width = svgRect.width;
    canvas.height = svgRect.height;
    
    // SVG als Bild laden
    const img = new Image();
    img.onload = function() {
        ctx.drawImage(img, 0, 0);
        
        // Als PNG herunterladen
        const downloadLink = document.createElement('a');
        downloadLink.href = canvas.toDataURL('image/png');
        downloadLink.download = 'diagram.png';
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
    };
    
    // SVG in Base64 umwandeln
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgData], {type: 'image/svg+xml;charset=utf-8'});
    const url = URL.createObjectURL(svgBlob);
    
    img.src = url;
}

// Funktion zum Laden des SVG in den Container
function loadSVG(containerId = 'svg-container') {
    const svgContainer = document.getElementById(containerId);
    if (!svgContainer) return;
    
    // Ladeanzeige hinzufügen
    svgContainer.innerHTML = `
        <div class="text-center py-4">
            <div class="spinner-border" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
            <div class="mt-2">Loading ER Model...</div>
        </div>
    `;
    
    fetch("/get_svg")
        .then(response => {
            if (!response.ok) {
                throw new Error("Error loading SVG: " + response.status);
            }
            return response.text();
        })
        .then(svgContent => {
            svgContainer.innerHTML = svgContent;

            // Warte, bis das SVG-Element im DOM verfügbar ist
            setTimeout(() => {
                let svgElement = svgContainer.querySelector("svg");
                if (svgElement) {
                    initializeSvgPanZoom(svgElement);
                } else {
                    console.error("SVG element not found!");
                }
            }, 100); // Kurze Verzögerung, um das SVG sicher in den DOM zu laden
        })
        .catch(error => {
            svgContainer.innerHTML = `
                <div class="text-center text-danger py-4">
                    <i class="fas fa-exclamation-triangle fa-2x mb-3"></i>
                    <p>${error.message}</p>
                </div>
            `;
        });
}

// SVG Pan-Zoom initialisieren
function initializeSvgPanZoom(svgElement) {
    try {
        let panZoomInstance = svgPanZoom(svgElement, {
            zoomEnabled: true,
            controlIconsEnabled: true,
            fit: true,
            center: true,
            minZoom: 0.5,
            maxZoom: 100,
            zoomScaleSensitivity: 0.5
        });

        // Falls Fenstergröße sich ändert, SVG anpassen
        window.addEventListener("resize", () => {
            panZoomInstance.resize();
            panZoomInstance.fit();
            panZoomInstance.center();
        });

    } catch (error) {
        console.error("Error initializing svgPanZoom:", error);
    }
}

// Event-Listener registrieren, wenn DOM geladen ist
document.addEventListener('DOMContentLoaded', function() {
    // SVG-Container-Element prüfen und SVG laden
    const svgContainer = document.getElementById('svg-container');
    if (svgContainer) {
        loadSVG();
    }
    
    // Download-Button-Event-Listener hinzufügen
    const downloadSvgBtn = document.getElementById('download-svg-btn');
    if (downloadSvgBtn) {
        downloadSvgBtn.addEventListener('click', function() {
            window.location.href = '/download_svg';
        });
    }
    
    // PNG-Export-Button-Event-Listener hinzufügen
    const exportPngBtn = document.getElementById('export-png-btn');
    if (exportPngBtn) {
        exportPngBtn.addEventListener('click', exportAsPNG);
    }
});