/**
 * ODM-AutoAssess - SVG-Verwaltung
 * Funktionen für die Darstellung, Manipulation und Export von SVG-Diagrammen
 */

/**
 * SVG laden und anzeigen
 */
export function loadSvg() {
  // Container zurücksetzen und neu erstellen
  const containerParent = document.querySelector('[id="svg-container"]')?.parentElement;
  if (containerParent) {
    // Container löschen und neu erstellen
    containerParent.innerHTML = '<div id="svg-container" style="width: 100%; min-height: 500px;"></div>';
  }
  
  this.loadingSvg = true;
  this.svgError = null;
  
  // SVG vom Server laden
  let url = '/get_svg';
  if (this.isAuthenticated && this.currentProject && this.currentProject.id) {
    url += `?project_id=${this.currentProject.id}`;
  }
  fetch(url)
    .then(response => {
      if (!response.ok) {
        throw new Error('Error loading SVG: ' + response.statusText);
      }
      return response.text();
    })
    .then(svgContent => {
      // Container erneut suchen, um sicherzustellen, dass er existiert
      const svgContainer = document.getElementById('svg-container');
      if (!svgContainer) {
        throw new Error('SVG-Container not found - try reloading the page');
      }
      
      // SVG-Inhalt einsetzen
      svgContainer.innerHTML = svgContent;
      
      // SVG-Pan-Zoom initialisieren
      setTimeout(() => {
        const svgElement = svgContainer.querySelector('svg');
        if (svgElement) {
          this.initializeSvgPanZoom(svgElement);
          this.svgLoaded = true;
        } else {
          throw new Error('SVG-Element not found in container');
        }
      }, 200);
    })
    .catch(error => {
      console.error('SVG loading error:', error);
      this.svgError = error.message;
    })
    .finally(() => {
      this.loadingSvg = false;
    });
}

/**
 * SVG-Pan-Zoom initialisieren
 */
export function initializeSvgPanZoom(svgElement) {
  try {
    const panZoomInstance = svgPanZoom(svgElement, {
      zoomEnabled: true,
      controlIconsEnabled: true,
      fit: true,
      center: true,
      minZoom: 0.1,
      maxZoom: 10,
      zoomScaleSensitivity: 0.5
    });

    // Falls Fenstergröße sich ändert, SVG anpassen
    window.addEventListener("resize", () => {
      panZoomInstance.resize();
      panZoomInstance.fit();
      panZoomInstance.center();
    });
    
    return panZoomInstance;
  } catch (error) {
    console.error("Error initializing svgPanZoom:", error);
    this.svgError = "Error initializing zoom functionality";
    return null;
  }
}

/**
 * SVG-Datei herunterladen
 */
export function downloadSvg() {
  let url = '/download_svg';
  if (this.isAuthenticated && this.currentProject && this.currentProject.id) {
    url += `?project_id=${this.currentProject.id}`;
  }
  window.location.href = url;
}

/**
 * SVG als PNG exportieren
 */
export function downloadPng() {
  const svgElement = document.querySelector('#er-model-svg-container svg');
  if (!svgElement) {
    this.svgError = "No SVG to export";
    return;
  }
  
  const svgRect = svgElement.getBoundingClientRect();
  const canvas = document.createElement('canvas');
  canvas.width = svgRect.width;
  canvas.height = svgRect.height;
  const ctx = canvas.getContext('2d');
  
  const img = new Image();
  img.onload = function() {
    ctx.drawImage(img, 0, 0);
    
    const downloadLink = document.createElement('a');
    downloadLink.href = canvas.toDataURL('image/png');
    downloadLink.download = 'diagram.png';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };
  
  const svgData = new XMLSerializer().serializeToString(svgElement);
  const svgBlob = new Blob([svgData], {type: 'image/svg+xml;charset=utf-8'});
  const url = URL.createObjectURL(svgBlob);
  
  img.src = url;
}

/**
 * Berechnete Styles für den SVG-Container
 */
export function getSvgContainerStyle() {
  if (this.dialogFullscreen) {
    return {
      width: '100%',
      height: 'calc(100vh - 180px)',
      minHeight: '500px'
    };
  } else {
    return {
      width: '100%',
      height: '500px',
      minHeight: '500px'
    };
  }
}

/**
 * SVG-Inhalt direkt laden
 */
export function loadSvgContent() {
  this.loadingSvg = true;
  this.svgError = null;
  this.zoomLevel = 1; // Zoom-Level zurücksetzen
  
  // Get current project ID (only for authenticated users with loaded projects)
  const projectId = (this.isAuthenticated && this.currentProject) ? this.currentProject.id : null;
  
  // SVG vom Server laden
  const url = projectId ? `/get_svg?project_id=${projectId}` : '/get_svg';
  fetch(url)
    .then(response => {
      if (!response.ok) {
        throw new Error('Error loading SVG: ' + response.statusText);
      }
      return response.text();
    })
    .then(svgContent => {
      // SVG-Inhalt direkt speichern
      this.svgContent = svgContent;
      
      // SVG-Element initialisieren nach DOM-Update
      this.$nextTick(() => {
        setTimeout(() => {
          const svgContainer = document.getElementById('er-model-svg-container');
          if (svgContainer) {
            const svgElement = svgContainer.querySelector('svg');
            if (svgElement) {
              // SVG-Element anpassen für besseren Zugriff
              svgElement.style.width = '100%';
              svgElement.style.height = '100%';
              
              // SVG Pan-Zoom initialisieren
              this.initializeSvgPanZoom(svgElement);
              this.svgLoaded = true;
            } else {
              console.error('SVG-Element not found in container');
              this.svgError = 'SVG-Element not found. Try again.';
            }
          } else {
            console.error('SVG-Container with ID "er-model-svg-container" not found');
            this.svgError = 'SVG-Container not found. Try again.';
          }
        }, 300); // Etwas Verzögerung für DOM-Rendering
      });
    })
    .catch(error => {
      console.error('SVG loading error:', error);
      this.svgError = error.message;
    })
    .finally(() => {
      this.loadingSvg = false;
    });
}

/**
 * Zoom-Funktionen für SVG
 */
export function zoomIn() {
  // SVG-Element und aktuelle Zoom-Ebene holen
  const svgContainer = document.getElementById('er-model-svg-container');
  if (!svgContainer) return;
  
  const svgElement = svgContainer.querySelector('svg');
  if (!svgElement) return;
  
  // SVG-Pan-Zoom-Instanz verwenden, falls verfügbar
  if (window.svgPanZoomInstance) {
    window.svgPanZoomInstance.zoomIn();
    return;
  }
  
  // Manuelle Zoom-Implementierung als Fallback
  this.zoomLevel = Math.min(this.zoomLevel + this.zoomStep, this.maxZoom);
  this.applyZoom(svgElement, this.zoomLevel);
}

export function zoomOut() {
  // SVG-Element und aktuelle Zoom-Ebene holen
  const svgContainer = document.getElementById('er-model-svg-container');
  if (!svgContainer) return;
  
  const svgElement = svgContainer.querySelector('svg');
  if (!svgElement) return;
  
  // SVG-Pan-Zoom-Instanz verwenden, falls verfügbar
  if (window.svgPanZoomInstance) {
    window.svgPanZoomInstance.zoomOut();
    return;
  }
  
  // Manuelle Zoom-Implementierung als Fallback
  this.zoomLevel = Math.max(this.zoomLevel - this.zoomStep, this.minZoom);
  this.applyZoom(svgElement, this.zoomLevel);
}

export function resetZoom() {
  // SVG-Element und aktuelle Zoom-Ebene holen
  const svgContainer = document.getElementById('er-model-svg-container');
  if (!svgContainer) return;
  
  const svgElement = svgContainer.querySelector('svg');
  if (!svgElement) return;
  
  // SVG-Pan-Zoom-Instanz verwenden, falls verfügbar
  if (window.svgPanZoomInstance) {
    window.svgPanZoomInstance.resetZoom();
    window.svgPanZoomInstance.center();
    return;
  }
  
  // Manuelle Zoom-Implementierung als Fallback
  this.zoomLevel = 1;
  this.applyZoom(svgElement, this.zoomLevel);
}

export function applyZoom(svgElement, zoomLevel) {
  if (!svgElement) return;
  
  // Aktuelle Transformationsmatrix auslesen
  let transform = svgElement.getAttribute('transform') || '';
  
  // Aktuellen scale-Wert extrahieren oder neu anlegen
  if (transform.includes('scale')) {
    transform = transform.replace(/scale\([^)]*\)/, `scale(${zoomLevel})`);
  } else {
    transform += ` scale(${zoomLevel})`;
  }
  
  // Transformationsmatrix anwenden
  svgElement.setAttribute('transform', transform.trim());
}
