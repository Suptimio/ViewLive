# Third-party notices

## Tree-sitter Markdown grammars

The bundled `tree-sitter-markdown` and `tree-sitter-markdown_inline` WebAssembly grammars are distributed under the MIT License.

Copyright (c) 2021 Matthias Deiml

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## web-tree-sitter

The bundled `web-tree-sitter` runtime is distributed under the MIT License.

Copyright (c) 2018 Max Brunsfeld

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Other bundled production dependencies

The following packages are included directly or transitively in the production
webview bundle. Versions are from `pnpm-lock.yaml`.

| Package | Version | License | Project |
| --- | --- | --- | --- |
| `@codemirror/lang-sql` | 6.10.0 | MIT | [codemirror/lang-sql](https://github.com/codemirror/lang-sql) |
| `@codemirror/language` | 6.13.1 | MIT | [codemirror/language](https://github.com/codemirror/language) |
| `@codemirror/legacy-modes` | 6.5.5 | MIT | [codemirror/legacy-modes](https://github.com/codemirror/legacy-modes) |
| `@codemirror/state` | 6.7.6 | MIT | [codemirror/state](https://github.com/codemirror/state) |
| `@codemirror/streamparser` | 6.0.0 | MIT | [codemirror/streamparser](https://code.haverbeke.berlin/codemirror/streamparser) |
| `@codemirror/view` | 6.44.2 | MIT | [codemirror/view](https://github.com/codemirror/view) |
| `@lezer/common` | 1.5.7 | MIT | [lezer-parser/common](https://github.com/lezer-parser/common) |
| `@lezer/cpp` | 1.1.6 | MIT | [lezer-parser/cpp](https://github.com/lezer-parser/cpp) |
| `@lezer/css` | 1.3.9 | MIT | [lezer-parser/css](https://github.com/lezer-parser/css) |
| `@lezer/go` | 1.0.1 | MIT | [lezer-parser/go](https://github.com/lezer-parser/go) |
| `@lezer/highlight` | 1.2.5 | MIT | [lezer-parser/highlight](https://github.com/lezer-parser/highlight) |
| `@lezer/html` | 1.3.13 | MIT | [lezer-parser/html](https://github.com/lezer-parser/html) |
| `@lezer/java` | 1.2.1 | MIT | [lezer-parser/java](https://github.com/lezer-parser/java) |
| `@lezer/javascript` | 1.5.7 | MIT | [lezer-parser/javascript](https://github.com/lezer-parser/javascript) |
| `@lezer/json` | 1.0.3 | MIT | [lezer-parser/json](https://github.com/lezer-parser/json) |
| `@lezer/lr` | 1.4.13 | MIT | [lezer-parser/lr](https://github.com/lezer-parser/lr) |
| `@lezer/python` | 1.1.20 | MIT | [lezer-parser/python](https://github.com/lezer-parser/python) |
| `@lezer/rust` | 1.0.3 | MIT | [lezer-parser/rust](https://github.com/lezer-parser/rust) |
| `@lezer/xml` | 1.0.6 | MIT | [lezer-parser/xml](https://github.com/lezer-parser/xml) |
| `@lezer/yaml` | 1.0.4 | MIT | [lezer-parser/yaml](https://github.com/lezer-parser/yaml) |
| `@marijn/find-cluster-break` | 1.0.4 | MIT | [marijnh/find-cluster-break](https://github.com/marijnh/find-cluster-break) |
| `katex` (incl. its fonts) | 0.19.1 | MIT | [KaTeX/KaTeX](https://github.com/KaTeX/KaTeX) |
| `style-mod` | 4.1.5 | MIT | [marijnh/style-mod](https://github.com/marijnh/style-mod) |
| `w3c-keyname` | 2.2.8 | MIT | [marijnh/w3c-keyname](https://github.com/marijnh/w3c-keyname) |

## Bundled production dependencies of the extension

The following packages are included directly or transitively in the extension
bundle (`dist/extension.js`); they print the PDF export (see `src/export/`).
Versions are from `pnpm-lock.yaml`.

| Package | Version | License | Project |
| --- | --- | --- | --- |
| `puppeteer-core` | 26.0.0 | Apache-2.0 | [puppeteer/puppeteer](https://github.com/puppeteer/puppeteer) |
| `@puppeteer/browsers` | 3.3.1 | Apache-2.0 | [puppeteer/puppeteer](https://github.com/puppeteer/puppeteer) |
| `chromium-bidi` | 157.0.8090-0 | Apache-2.0 | [GoogleChromeLabs/chromium-bidi](https://github.com/GoogleChromeLabs/chromium-bidi) |
| `webdriver-bidi-protocol` | 1.0.2 | Apache-2.0 | [GoogleChromeLabs/webdriver-bidi-protocol](https://github.com/GoogleChromeLabs/webdriver-bidi-protocol) |
| `ansi-regex` | 6.6.0 | MIT | [chalk/ansi-regex](https://github.com/chalk/ansi-regex) |
| `ansi-styles` | 6.2.3 | MIT | [chalk/ansi-styles](https://github.com/chalk/ansi-styles) |
| `emoji-regex` | 10.6.0 | MIT | [mathiasbynens/emoji-regex](https://github.com/mathiasbynens/emoji-regex) |
| `escalade` | 3.2.0 | MIT | [lukeed/escalade](https://github.com/lukeed/escalade) |
| `get-east-asian-width` | 1.7.0 | MIT | [sindresorhus/get-east-asian-width](https://github.com/sindresorhus/get-east-asian-width) |
| `mitt` | 3.0.1 | MIT | [developit/mitt](https://github.com/developit/mitt) |
| `modern-tar` | 0.8.7 | MIT | [ayuhito/modern-tar](https://github.com/ayuhito/modern-tar) |
| `string-width` | 8.3.0 | MIT | [sindresorhus/string-width](https://github.com/sindresorhus/string-width) |
| `strip-ansi` | 7.2.0 | MIT | [chalk/strip-ansi](https://github.com/chalk/strip-ansi) |
| `wrap-ansi` | 9.0.2 | MIT | [chalk/wrap-ansi](https://github.com/chalk/wrap-ansi) |
| `ws` | 8.23.1 | MIT | [websockets/ws](https://github.com/websockets/ws) |
| `yargs` | 18.2.0 | MIT | [yargs/yargs](https://github.com/yargs/yargs) |
| `cliui` | 9.0.1 | ISC | [yargs/cliui](https://github.com/yargs/cliui) |
| `get-caller-file` | 2.0.5 | ISC | [stefanpenner/get-caller-file](https://github.com/stefanpenner/get-caller-file) |
| `y18n` | 5.0.8 | ISC | [yargs/y18n](https://github.com/yargs/y18n) |
| `yargs-parser` | 22.0.0 | ISC | [yargs/yargs-parser](https://github.com/yargs/yargs-parser) |

### MIT-licensed packages

Copyright notices for the MIT-licensed packages above:

- `ansi-regex`, `ansi-styles`, `get-east-asian-width`, `string-width`, `strip-ansi`, `wrap-ansi`: Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (https://sindresorhus.com).
- `emoji-regex`: Copyright Mathias Bynens <https://mathiasbynens.be/>.
- `escalade`: Copyright (c) Luke Edwards <luke.edwards05@gmail.com> (lukeed.com).
- `mitt`: Copyright (c) 2021 Jason Miller.
- `modern-tar`: Copyright (c) 2025 Ayuhito.
- `ws`: Copyright (c) 2011 Einar Otto Stangvik <einaros@gmail.com>.
- `yargs`: Copyright 2010 James Halliday (mail@substack.net); Modified work Copyright 2014 Contributors (ben@npmjs.com).
- `@codemirror/lang-sql`, `@codemirror/language`, `@codemirror/legacy-modes`, `@codemirror/state`, `@codemirror/streamparser`, `@codemirror/view`: Copyright (C) 2018-2021 by Marijn Haverbeke and others.
- `@lezer/common`, `@lezer/css`, `@lezer/highlight`, `@lezer/html`, `@lezer/javascript`, `@lezer/lr`, `@lezer/rust`, `@lezer/xml`, `style-mod`: Copyright (C) 2018 by Marijn Haverbeke and others.
- `@lezer/cpp`, `@lezer/go`, `@lezer/java`, `@lezer/python`: Copyright (C) 2020 by Marijn Haverbeke and others.
- `@lezer/json`: Copyright (C) 2020 by Marijn Haverbeke, Arun Srinivasan and others.
- `@lezer/yaml`: Copyright (C) 2024 by Marijn Haverbeke and others.
- `@marijn/find-cluster-break`: Copyright (C) 2024 by Marijn Haverbeke.
- `w3c-keyname`: Copyright (C) 2016 by Marijn Haverbeke and others.

Each package listed above is licensed under the MIT License, except where
another license is also listed. The following MIT terms apply:

MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

### ISC-licensed packages

- `cliui`, `y18n`: Copyright (c) 2015, Contributors.
- `get-caller-file`: Copyright 2018 Stefan Penner.
- `yargs-parser`: Copyright (c) 2016, Contributors.

ISC License

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

### Apache License 2.0

- `puppeteer-core`, `@puppeteer/browsers`: Copyright 2017 Google Inc.
- `chromium-bidi`: Copyright 2022 Google LLC.
- `webdriver-bidi-protocol`: Copyright 2024 Google Inc.

These packages are licensed under the Apache License 2.0; none of them ships a
NOTICE file. The license terms:

Apache License
Version 2.0, January 2004
http://www.apache.org/licenses/

TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

1. Definitions.

   "License" shall mean the terms and conditions for use, reproduction, and
   distribution as defined by Sections 1 through 9 of this document.

   "Licensor" shall mean the copyright owner or entity authorized by the
   copyright owner that is granting the License.

   "Legal Entity" shall mean the union of the acting entity and all other
   entities that control, are controlled by, or are under common control with
   that entity. For the purposes of this definition, "control" means (i) the
   power, direct or indirect, to cause the direction or management of such
   entity, whether by contract or otherwise, or (ii) ownership of fifty
   percent (50%) or more of the outstanding shares, or (iii) beneficial
   ownership of such entity.

   "You" (or "Your") shall mean an individual or Legal Entity exercising
   permissions granted by this License.

   "Source" form shall mean the preferred form for making modifications,
   including but not limited to software source code, documentation source,
   and configuration files.

   "Object" form shall mean any form resulting from mechanical transformation
   or translation of a Source form, including but not limited to compiled
   object code, generated documentation, and conversions to other media types.

   "Work" shall mean the work of authorship, whether in Source or Object form,
   made available under the License, as indicated by a copyright notice that
   is included in or attached to the work (an example is provided in the
   Appendix below).

   "Derivative Works" shall mean any work, whether in Source or Object form,
   that is based on (or derived from) the Work and for which the editorial
   revisions, annotations, elaborations, or other modifications represent,
   as a whole, an original work of authorship. For the purposes of this
   License, Derivative Works shall not include works that remain separable
   from, or merely link (or bind by name) to the interfaces of, the Work and
   Derivative Works thereof.

   "Contribution" shall mean any work of authorship, including the original
   version of the Work and any modifications or additions to that Work or
   Derivative Works thereof, that is intentionally submitted to Licensor for
   inclusion in the Work by the copyright owner or by an individual or Legal
   Entity authorized to submit on behalf of the copyright owner. For the
   purposes of this definition, "submitted" means any form of electronic,
   verbal, or written communication sent to the Licensor or its
   representatives, including but not limited to communication on electronic
   mailing lists, source code control systems, and issue tracking systems that
   are managed by, or on behalf of, the Licensor for the purpose of discussing
   and improving the Work, but excluding communication that is conspicuously
   marked or otherwise designated in writing by the copyright owner as "Not a
   Contribution."

   "Contributor" shall mean Licensor and any individual or Legal Entity on
   behalf of whom a Contribution has been received by Licensor and
   subsequently incorporated within the Work.

2. Grant of Copyright License. Subject to the terms and conditions of this
   License, each Contributor hereby grants to You a perpetual, worldwide,
   non-exclusive, no-charge, royalty-free, irrevocable copyright license to
   reproduce, prepare Derivative Works of, publicly display, publicly perform,
   sublicense, and distribute the Work and such Derivative Works in Source or
   Object form.

3. Grant of Patent License. Subject to the terms and conditions of this
   License, each Contributor hereby grants to You a perpetual, worldwide,
   non-exclusive, no-charge, royalty-free, irrevocable (except as stated in
   this section) patent license to make, have made, use, offer to sell, sell,
   import, and otherwise transfer the Work, where such license applies only
   to those patent claims licensable by such Contributor that are necessarily
   infringed by their Contribution(s) alone or by combination of their
   Contribution(s) with the Work to which such Contribution(s) was submitted.
   If You institute patent litigation against any entity (including a
   cross-claim or counterclaim in a lawsuit) alleging that the Work or a
   Contribution incorporated within the Work constitutes direct or
   contributory patent infringement, then any patent licenses granted to You
   under this License for that Work shall terminate as of the date such
   litigation is filed.

4. Redistribution. You may reproduce and distribute copies of the Work or
   Derivative Works thereof in any medium, with or without modifications, and
   in Source or Object form, provided that You meet the following conditions:

   (a) You must give any other recipients of the Work or Derivative Works a
       copy of this License; and

   (b) You must cause any modified files to carry prominent notices stating
       that You changed the files; and

   (c) You must retain, in the Source form of any Derivative Works that You
       distribute, all copyright, patent, trademark, and attribution notices
       from the Source form of the Work, excluding those notices that do not
       pertain to any part of the Derivative Works; and

   (d) If the Work includes a "NOTICE" text file as part of its distribution,
       then any Derivative Works that You distribute must include a readable
       copy of the attribution notices contained within such NOTICE file,
       excluding those notices that do not pertain to any part of the
       Derivative Works, in at least one of the following places: within a
       NOTICE text file distributed as part of the Derivative Works; within
       the Source form or documentation, if provided along with the Derivative
       Works; or, within a display generated by the Derivative Works, if and
       wherever such third-party notices normally appear. The contents of the
       NOTICE file are for informational purposes only and do not modify the
       License. You may add Your own attribution notices within Derivative
       Works that You distribute, alongside or as an addendum to the NOTICE
       text from the Work, provided that such additional attribution notices
       cannot be construed as modifying the License.

   You may add Your own copyright statement to Your modifications and may
   provide additional or different license terms and conditions for use,
   reproduction, or distribution of Your modifications, or for any such
   Derivative Works as a whole, provided Your use, reproduction, and
   distribution of the Work otherwise complies with the conditions stated in
   this License.

5. Submission of Contributions. Unless You explicitly state otherwise, any
   Contribution intentionally submitted for inclusion in the Work by You to
   the Licensor shall be under the terms and conditions of this License,
   without any additional terms or conditions. Notwithstanding the above,
   nothing herein shall supersede or modify the terms of any separate license
   agreement you may have executed with Licensor regarding such Contributions.

6. Trademarks. This License does not grant permission to use the trade names,
   trademarks, service marks, or product names of the Licensor, except as
   required for reasonable and customary use in describing the origin of the
   Work and reproducing the content of the NOTICE file.

7. Disclaimer of Warranty. Unless required by applicable law or agreed to in
   writing, Licensor provides the Work (and each Contributor provides its
   Contributions) on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF
   ANY KIND, either express or implied, including, without limitation, any
   warranties or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or
   FITNESS FOR A PARTICULAR PURPOSE. You are solely responsible for
   determining the appropriateness of using or redistributing the Work and
   assume any risks associated with Your exercise of permissions under this
   License.

8. Limitation of Liability. In no event and under no legal theory, whether in
   tort (including negligence), contract, or otherwise, unless required by
   applicable law (such as deliberate and grossly negligent acts) or agreed
   to in writing, shall any Contributor be liable to You for damages,
   including any direct, indirect, special, incidental, or consequential
   damages of any character arising as a result of this License or out of the
   use or inability to use the Work (including but not limited to damages for
   loss of goodwill, work stoppage, computer failure or malfunction, or any
   and all other commercial damages or losses), even if such Contributor has
   been advised of the possibility of such damages.

9. Accepting Warranty or Additional Liability. While redistributing the Work
   or Derivative Works thereof, You may choose to offer, and charge a fee for,
   acceptance of support, warranty, indemnity, or other liability obligations
   and/or rights consistent with this License. However, in accepting such
   obligations, You may act only on Your own behalf and on Your sole
   responsibility, not on behalf of any other Contributor, and only if You
   agree to indemnify, defend, and hold each Contributor harmless for any
   liability incurred by, or claims asserted against, such Contributor by
   reason of your accepting any such warranty or additional liability.

END OF TERMS AND CONDITIONS

APPENDIX: How to apply the Apache License to your work.

To apply the Apache License to your work, attach the following boilerplate
notice, with the fields enclosed by brackets "[]" replaced with your own
identifying information. (Don't include the brackets!) The text should be
enclosed in the appropriate comment syntax for the file format. We also
recommend that a file or class name and description of purpose be included on
the same "printed page" as the copyright notice for easier identification
within third-party archives.

Copyright [yyyy] [name of copyright owner]

Licensed under the Apache License, Version 2.0 (the "License"); you may not
use this file except in compliance with the License. You may obtain a copy of
the License at

http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS, WITHOUT
WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the
License for the specific language governing permissions and limitations under
the License.
