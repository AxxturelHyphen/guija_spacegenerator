# Kinetic Type Font Setup

The kinetic type tool loads optional local fonts from:

```powershell
public\fonts\kinetic\
```

Expected filenames:

```text
TT-Bluescreens-Medium.ttf
TT-Travels-Next-Bold.ttf
Inter-Medium.otf
Agrandir-TightBlack.otf
ApocLC-Regular.otf
BaseNeue-CondensedBlack.ttf
Cairo-Black.ttf
```

Current files were copied from your local ZIPs in `C:\Users\hnsgu\Documents\FONTS`:

- `TT-Bluescreens-Medium.ttf` from `tt_bluescreens.zip` / `TT Bluescreens Trial Medium.ttf`
- `TT-Travels-Next-Bold.ttf` from `tt_travels_next.zip` / `TT Travels Next Trial Bold.ttf`
- `Inter-Medium.otf` from `inter.zip` / `Inter-Medium.otf`
- `Agrandir-TightBlack.otf` from `Agrandir_-_Free_For_Personal_Use.zip` / `Agrandir-Tight.otf`
- `ApocLC-Regular.otf` from `apicalc-regular_sZcBe.zip` / `ApicalC Regular.otf`
- `BaseNeue-CondensedBlack.ttf` from `base_neue.zip` / `BaseNeueTrial-CondensedBlack.ttf`
- `Cairo-Black.ttf` from `cairo.zip` / `Cairo.ttf`

The tool does not download or bundle commercial fonts. Add proprietary font files only when you have a valid license that permits local project use.

Open-source options:

- Inter: download from the official Inter project or a trusted package that preserves the SIL Open Font License.
- Cairo: download from the official Cairo project or a trusted package that preserves the SIL Open Font License.

Commercial/proprietary options:

- TT BlueScreens
- TT Travels Next
- Agrandir
- Apoc_LC
- BaseNeue

If a file is missing, the font dropdown still shows the entry and the UI displays a missing font warning. Canvas rendering falls back to:

```text
system-ui, Arial Narrow, Impact, sans-serif
```

No global app fonts are changed. Fonts are loaded dynamically by the kinetic type tool only after `/tools/kinetic-type` opens.
