% One page CV, compile with XeLaTeX.
% Started from Deedy-Resume (https://github.com/deedydas/Deedy-Resume).
% The title font follows https://ameroyer.github.io
\NeedsTeXFormat{LaTeX2e}
\ProvidesClass{single-page-resume}[2026/12/25 CV class]
\DeclareOption*{\PassOptionsToClass{\CurrentOption}{article}}
\ProcessOptions\relax
\LoadClass[10pt]{article}

\usepackage[hmargin=1.45cm, top=1.15cm, bottom=0.9cm]{geometry}
\usepackage{xcolor}
\usepackage{fontspec}
\usepackage{fontawesome6}
\usepackage{hyperref}

% Colours
\definecolor{ink}{HTML}{262428}
\definecolor{muted}{HTML}{625E65}
\definecolor{accent}{HTML}{6741A5}
\definecolor{line}{HTML}{D8CFEA}
\hypersetup{hidelinks, pdftitle={Amélie Royer - CV}, pdfauthor={Amélie Royer}, pdflang={en},
  pdfsubject={Research Scientist: multimodal learning and computer vision}}

% Keep the text clean when it is copied or read by software. The hyphen of Source Sans 3 is read
% as a special character, so hyphens come from Lato, and the link arrow is drawn, not an icon.
\newfontfamily\hyphenfont{Lato}[Path=fonts/lato/, Extension=.ttf, UprightFont=*-Reg, BoldFont=*-Bol]
\newXeTeXintercharclass\hyphenclass
\XeTeXcharclass`\-=\hyphenclass
\XeTeXinterchartoks 0 \hyphenclass={\begingroup\hyphenfont}
\XeTeXinterchartoks 4095 \hyphenclass={\begingroup\hyphenfont}
\XeTeXinterchartoks \hyphenclass 0={\endgroup}
\XeTeXinterchartoks \hyphenclass 4095={\endgroup}
\AtBeginDocument{\XeTeXinterchartokenstate=1 }
\newcommand{\linkarrow}{\hbox to 6pt{\special{pdf:content 0.404 0.255 0.647 RG 0.75 w 1 J 1 j
  2.4 4.9 m 0.4 4.9 l 0.4 0.3 l 5 0.3 l 5 2.3 l S 2.5 2.8 m 5.6 5.9 l S 3.6 5.9 m 5.6 5.9 l 5.6 3.9 l S}\hss}}

% Fonts: Source Sans 3 for the text, Marcellus for the titles
\setmainfont{SourceSans3}[Path=fonts/sourcesans/, Extension=.otf,
  UprightFont=*-Regular, BoldFont=*-Semibold, ItalicFont=*-RegularIt]
\newfontfamily\titlefont{Marcellus-Regular}[Path=fonts/marcellus/, Extension=.ttf]

\pagestyle{empty}
\setlength{\parindent}{0pt}
\setlength{\parskip}{0pt}
\newcommand{\textsize}{\fontsize{9.8pt}{12.6pt}\selectfont}
\AtBeginDocument{\color{ink}\textsize}

% Space between entries, and between sections
\newlength{\entrygap}\setlength{\entrygap}{5.6pt}
\newlength{\sectiongap}\setlength{\sectiongap}{7.5pt}

% \cvheader{name}{role}{contact details}
\newcommand{\cvheader}[3]{%
  {\titlefont\fontsize{33pt}{36pt}\selectfont #1\par}\vspace{3pt}%
  {\fontsize{12pt}{15pt}\selectfont\color{accent}#2\hfill\color{muted}\textsize Updated \monthyear\par}\vspace{6pt}%
  {\textsize #3\par}\vspace{6pt}%
  {\color{line}\hrule height 0.8pt}\vspace{15pt}}
\newcommand{\monthyear}{\ifcase\month\or January\or February\or March\or April\or May\or June\or
  July\or August\or September\or October\or November\or December\fi\ \number\year}
% \contact{icon}{address}{label}
\newcommand{\contact}[3]{\mbox{\href{#2}{{\color{accent}#1}\hspace{4pt}#3}}}

% Titles
\renewcommand{\section}[1]{{\titlefont\fontsize{16pt}{18pt}\selectfont\color{accent}#1\par}\vspace{5pt}}
\newcommand{\sectionend}{\par\vspace{\sectiongap}}
% \side{title}{text}: a block in the narrow column
\newcommand{\side}[2]{{\raggedright\textbf{#1}\par #2\par}\vspace{\entrygap}}

% \entry{place}{role}{dates}{description}
\newcommand{\entry}[4]{{\raggedright\textbf{#1}\ifx&#2&\else{\color{accent}\hspace{6pt}#2}\fi
  \hfill{\color{muted}#3}\par #4\par}\vspace{\entrygap}}

% \paper{venue}{year}{address}{title}{authors}
\newcommand{\paper}[5]{{\raggedright\linked{#3}{#4}\par
  {\color{muted}#5\hfill{\color{accent}#1} #2}\par}\vspace{\papergap}}
\newlength{\papergap}\setlength{\papergap}{6pt}
% \linked{address}{title}: a bold title with a small arrow, to show that it is a link
\newcommand{\linked}[2]{\href{#1}{\textbf{#2}\hspace{4pt}\mbox{\linkarrow}}}
\newcommand{\me}{{\color{ink}\textbf{A. Royer}}}
\newcommand{\eq}{\rlap{*}\hspace{3.6pt}} % equal contribution
