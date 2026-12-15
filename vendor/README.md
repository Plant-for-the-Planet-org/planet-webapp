# vendor

## xlsx-0.20.3.tgz

Last update: 15 December 2026

SheetJS (the `xlsx` package) stopped publishing to npm at 0.18.5.
Newer versions only come from https://cdn.sheetjs.com, so we keep a copy here.
That way installs don't depend on their server being up.

npm audit and Dependabot can't check this file, so watch for updates by hand:

- New versions: https://git.sheetjs.com/sheetjs/sheetjs/tags.rss
- Security issues: https://cdn.sheetjs.com/advisories/

To update:

1. Download the new file: `curl -L -o vendor/xlsx-<version>.tgz https://cdn.sheetjs.com/xlsx-<version>/xlsx-<version>.tgz`
2. Delete the old `.tgz` and change the `xlsx` line in `package.json` to the new file name.
3. Run `npm install`.
4. Test a Bulk Codes upload with an `.xlsx` and a `.csv` file.
