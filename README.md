# Van Slagen & Zonen — website

Dit pakket is klaar voor GitHub Pages. Er is geen build, npm-installatie of server nodig.

## Uploaden

1. Pak de ZIP uit. Upload de uitgepakte bestanden, niet het ZIP-bestand zelf.
2. Maak in GitHub Desktop een nieuwe repository (File > New repository).
3. Kopieer de inhoud van deze ZIP naar de repositorymap: index.html en assets/ moeten direct in de hoofdmap staan, zonder extra bovenliggende websitemap.
4. Voeg in GitHub Desktop een commit toe en kies Publish repository. Gebruik voor GitHub Free een openbare repository.
5. Ga op GitHub naar de repository: Settings > Pages.
6. Kies onder Build and deployment: Source = Deploy from a branch, Branch = main, Folder = / (root). Klik Save.
7. De link naar de gepubliceerde website verschijnt bij Settings > Pages zodra de publicatie klaar is.

## Originele hero-video

assets/hero/aykop-video.mp4 is het originele bestand, ongewijzigd (79.718.671 bytes).
De webupload van GitHub accepteert maximaal 25 MiB per bestand. Gebruik daarom GitHub Desktop of Git voor dit pakket. Het videobestand blijft onder de Git-limiet van 100 MiB; een waarschuwing voor bestanden boven 50 MiB kan verschijnen, maar de push is toegestaan.

## Inhoud

- index.html: startpagina
- site.css en brand.css: vormgeving
- site.js en assets/: scripts, foto's, films, logo's, lettertypen en licenties
- privacy.html en credits.html: informatiepagina's
- .nojekyll: publiceert de statische bestanden zonder Jekyll-build

Alle websitepaden zijn relatief en werken ook op een GitHub Pages-projectadres met een repositorynaam in het pad.

## Officiële uitleg

- Pages instellen: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- Bestandslimieten: https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github
