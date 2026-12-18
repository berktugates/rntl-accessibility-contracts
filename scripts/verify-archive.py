"""Compare an npm tarball with the package files in a trusted checkout."""

import argparse
from pathlib import Path
import tarfile


FILES = {"LICENSE", "README.md", "index.cjs", "index.d.ts", "index.mjs", "package.json"}


def verify(archive, package_dir):
    expected = {f"package/{name}": (package_dir / name).read_bytes() for name in FILES}
    seen = set()
    with tarfile.open(archive, "r:gz") as tar:
        for entry in tar:
            name = entry.name
            if name not in expected:
                raise ValueError(f"Unexpected archive entry: {name!r}")
            if name in seen:
                raise ValueError(f"Duplicate archive entry: {name!r}")
            if entry.type not in (tarfile.REGTYPE, tarfile.AREGTYPE) or entry.issparse():
                raise ValueError(f"Not a regular file: {name!r}")
            data = expected[name]
            if entry.size != len(data):
                raise ValueError(f"Contents differ: {name!r}")
            with tar.extractfile(entry) as contents:
                if contents.read(len(data) + 1) != data:
                    raise ValueError(f"Contents differ: {name!r}")
            seen.add(name)
    if missing := expected.keys() - seen:
        raise ValueError(f"Missing archive entries: {', '.join(sorted(missing))}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument(
        "--package-dir",
        type=Path,
        default=Path(__file__).resolve().parents[1] / "package",
        help="package directory in a trusted release checkout (default: this checkout)",
    )
    args = parser.parse_args()
    try:
        verify(args.archive, args.package_dir)
    except (OSError, EOFError, ValueError, tarfile.TarError) as error:
        parser.exit(1, f"Archive verification failed: {error}\n")
    print("All six package files match the reference directory.")
