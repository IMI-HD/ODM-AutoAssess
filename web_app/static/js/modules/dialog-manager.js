/**
 * Dialog Manager - Zentrale Verwaltung aller Dialoge
 */

class DialogManager {
  constructor() {
    this.activeDialogs = new Set();
    this.dialogStates = new Map();
    this.eventListeners = new Map();
  }

  // Dialog registrieren
  registerDialog(dialogId, vueInstance) {
    this.dialogStates.set(dialogId, {
      isOpen: false,
      isOpening: false,
      isClosing: false,
      vueInstance: vueInstance,
      data: null
    });
  }

  // Dialog öffnen
  openDialog(dialogId, data = null) {
    const state = this.dialogStates.get(dialogId);
    if (!state) {
      console.error(`Dialog ${dialogId} is not registered`);
      return false;
    }

    // Verhindere mehrfaches Öffnen
    if (state.isOpen || state.isOpening) {
      console.log(`Dialog ${dialogId} is already open or is opening`);
      return false;
    }

    console.log(`Open Dialog: ${dialogId}`);
    
    state.isOpening = true;
    state.data = data;

    // Schließe andere Dialoge des gleichen Typs
    this.closeOtherDialogs(dialogId);

    // Dialog öffnen
    setTimeout(() => {
      state.isOpen = true;
      state.isOpening = false;
      this.activeDialogs.add(dialogId);
      
      // Vue-State aktualisieren
      if (state.vueInstance) {
        this.updateVueState(dialogId, true, data);
      }
    }, 50);

    return true;
  }

  // Dialog schließen
  closeDialog(dialogId) {
    const state = this.dialogStates.get(dialogId);
    if (!state) {
      console.error(`Dialog ${dialogId} is not registered`);
      return false;
    }

    // Verhindere mehrfaches Schließen
    if (!state.isOpen || state.isClosing) {
      console.log(`Dialog ${dialogId} is already closed or is closing`);
      return false;
    }

    console.log(`Close Dialog: ${dialogId}`);
    
    state.isClosing = true;

    // Dialog schließen
    setTimeout(() => {
      state.isOpen = false;
      state.isClosing = false;
      state.data = null;
      this.activeDialogs.delete(dialogId);
      
      // Vue-State aktualisieren
      if (state.vueInstance) {
        this.updateVueState(dialogId, false, null);
      }
    }, 50);

    return true;
  }

  // Andere Dialoge schließen
  closeOtherDialogs(exceptDialogId) {
    for (const [dialogId, state] of this.dialogStates) {
      if (dialogId !== exceptDialogId && state.isOpen) {
        this.closeDialog(dialogId);
      }
    }
  }

  // Alle Dialoge schließen
  closeAllDialogs() {
    for (const dialogId of this.activeDialogs) {
      this.closeDialog(dialogId);
    }
  }

  // Vue-State aktualisieren
  updateVueState(dialogId, isOpen, data) {
    const state = this.dialogStates.get(dialogId);
    if (!state || !state.vueInstance) return;

    const vue = state.vueInstance;
    
    switch (dialogId) {
      case 'itemDetails':
        vue.showDetailDialog = isOpen;
        vue.selectedDetailItem = data;
        if (data) {
          vue.textInputValue = data['Answers-Text'] || '';
        } else {
          vue.textInputValue = '';
          vue.answerChangeStatus = null;
        }
        break;
      
      case 'metadataStructure':
        vue.showMetadataDialog = isOpen;
        break;
        
      // Weitere Dialoge hier hinzufügen...
    }
  }

  // Dialog-Status prüfen
  isDialogOpen(dialogId) {
    const state = this.dialogStates.get(dialogId);
    return state ? state.isOpen : false;
  }

  // Escape-Key Handler
  handleEscapeKey() {
    if (this.activeDialogs.size > 0) {
      // Schließe den zuletzt geöffneten Dialog
      const lastDialog = Array.from(this.activeDialogs).pop();
      this.closeDialog(lastDialog);
    }
  }
}

// Globale Instanz erstellen
window.dialogManager = new DialogManager();

export default window.dialogManager; 