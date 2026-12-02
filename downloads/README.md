# Developer downloads

Wave Background is distributed as a portable ZIP containing its shared runtime,
styles, standalone example, generated color tokens, instructions and license.
The archive version follows the DS Nav Bar version badge in `index.html`.

Build and verify from the repository root:

```sh
python3 tools/package-wave-background.py
python3 tools/package-wave-background.py --check
```

Generated outputs:

- `spacebridge-wave-background-<DS version>.zip`
- `spacebridge-wave-background-<DS version>.zip.sha256`

The DS component page links to this archive for local use. Attach the same ZIP
and checksum to the corresponding GitHub Release. `release-ds.yml` verifies and
publishes these assets plus the CSS package when a new DS version reaches main.
Existing releases are left unchanged. The included manifest records
the DS version and SHA-256 hashes of all distributed files.

See [integration documentation](../effects/wave-background/README.md).
