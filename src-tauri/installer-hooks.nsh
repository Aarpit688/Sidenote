!macro NSIS_HOOK_POSTINSTALL
  DetailPrint "Setting up local speech and answer models in the background..."
  Exec '"$INSTDIR\sidenote.exe" --setup-local-models'
!macroend
