# BH Research 2.0 — Black Hole Evolutionary Fingerprint

[**Try the app**](https://triplesith.github.io/bh-research/) · [**Video introductorio · 2:47**](https://triplesith.github.io/bh-research/video/) · [**Guía en español**](https://triplesith.github.io/bh-research/guia.html)

[**DOI 10.5281/zenodo.25215979**](https://doi.org/10.5281/zenodo.25215979) · [**Informe científico / Technical report**](https://zenodo.org/records/25215979) · [BibTeX](BH-Research.bib)

Use **Ctrl + K** to search tools, **F1** for contextual help and the sidebar to switch between simulations and analysis.

## English

**29 tools** across 6 areas, including 21 exploratory research labs. The [scientific library](https://triplesith.github.io/bh-research/biblioteca.html) links methods, limits and credits to each lab. The static site includes processed observational series, derived profiles, model grids and selected tables. Third-party inputs retain their original terms.

Can an unresolved compact binary resemble a single star? Use the Spanish-language simulator to explore mass transfer, stellar irradiation, tides and color mixing. Start with [mass transfer](https://triplesith.github.io/bh-research/transferencia.html), select **El disco se llena**, then choose **Analizar huella**. Rotate the trajectory and switch between physical and normalized scales. Compare with paired g and r photometry using the CSV format below.

The three simulation entry points share one numerical engine. Separate models explore unresolved binaries, wind photospheres, an atlas of 20 signatures and simulated observations. Templates based on known systems generate synthetic predictions. Similarity alone cannot identify a black hole. This public tool does not bundle the private research archive or original survey light curves.

## Español

**29 herramientas** en 6 áreas, con 21 laboratorios experimentales. La [biblioteca científica](https://triplesith.github.io/bh-research/biblioteca.html) detalla métodos, fuentes y límites. Se incluyen resultados observacionales procesados y modelos. Las mediciones de terceros conservan sus condiciones originales. Los CSV de cada estudio tienen esquemas específicos.

El menú lateral agrupa las herramientas de simulación y análisis. Buscá por fenómeno con **Ctrl + K**. Podés contraer el menú y consultar la ayuda de la pantalla con **F1**. Transferencia, mezcla y mareas recuerdan por separado el escenario de la pestaña si el navegador permite almacenamiento local de sesión.

[Simulador](https://triplesith.github.io/bh-research/transferencia.html) · [Comparador](https://triplesith.github.io/bh-research/huella.html) · [Atlas](https://triplesith.github.io/bh-research/atlas.html) · [Observatorio](https://triplesith.github.io/bh-research/observatorio.html)

Mezcla, mareas y transferencia comparten motor, escenarios y formato de parámetros. La binaria sin resolver, la fotosfera de viento y el observatorio tienen supuestos físicos propios. Consultá el botón Ayuda y la guía para interpretar cada resultado. Los umbrales y las diferencias entre curvas son exploratorios. Guardá el commit, el escenario JSON y la curva CSV para repetir el ensayo.

## Citation / Cómo citar

Giménez, D. (2026). *¿Cuándo puede una binaria compacta parecer una sola estrella? De la semejanza fotométrica a la identificación física del emisor* (v0.2.1). Zenodo. [10.5281/zenodo.25215979](https://doi.org/10.5281/zenodo.25215979).

The DOI identifies the exploratory technical report, which covers research through series 1.23 and has not been peer reviewed. For BH Research 2.0, also record the Git commit, scenario and parameters. Cite the original observational sources separately.

El DOI identifica el informe técnico exploratorio, sin revisión por pares, que cubre los ensayos hasta la serie 1.23. Al usar BH Research 2.0 indicá también el commit, el escenario y los parámetros. Citá por separado las [fuentes observacionales](https://triplesith.github.io/bh-research/biblioteca.html). El parecido fotométrico por sí solo no permite identificar un agujero negro.

[Zenodo · PDF y suplemento](https://zenodo.org/records/25215979) · [CITATION.cff](CITATION.cff) · [BibTeX](BH-Research.bib)

## CSV

```csv
day,g,r,eg,er
0,16.42,16.10,0.03,0.04
1.5,16.21,16.05,0.04,0.04
```

Synthetic example. Relative days, AB magnitudes and positive errors in magnitudes. Use a common epoch and matching filters. Measurements stay in the browser. Passing a simulation to the comparator uses session storage for that tab.

Ejemplo sintético. Días relativos, magnitudes AB y errores positivos en magnitudes. Comprobá que coincidan el origen del tiempo y las bandas. Los datos propios se leen localmente. La última simulación enviada al comparador se conserva en la sesión de la pestaña.

## Installation / Instalación

Extract the archive and open `index.html` in a modern browser with JavaScript. For static hosting, copy all files and subdirectories together into one directory. Use CSV if browser storage is unavailable.

Extraé el ZIP y abrí `index.html` o copiá los archivos y subdirectorios juntos a una carpeta del servidor. Sin base de datos ni dependencias externas para simular. Si el navegador bloquea el almacenamiento usá el intercambio por CSV.

## Credits / Créditos

Dario Giménez · 2026 · BH Research

Software — [MIT](LICENSE)

Original explanatory texts and tables / Textos y tablas originales — [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

[Models and sources / Modelos y fuentes](https://triplesith.github.io/bh-research/guia.html#fuentes). Third-party works retain their own terms. Los materiales de terceros conservan sus condiciones.
