#!/bin/bash

# Get project root

SCRIPT_PATH=$(dirname "$0")
PROJECT_ROOT=$(realpath "$SCRIPT_PATH")

# Jump in src, and build extension.

( cd "$PROJECT_ROOT/src" || exit \
&& gnome-extensions pack \
    --extra-source=common.js \
    --extra-source=parts/ \
    --extra-source=prefsParts/ \
    --extra-source="$PROJECT_ROOT/data/icons/" \
    --extra-source="$PROJECT_ROOT/data/ui/" \
    --schema="$PROJECT_ROOT/schemas/org.gnome.shell.extensions.screencastExtraFeature.gschema.xml" \
    --podir="$PROJECT_ROOT/po/" \
    --out-dir="$PROJECT_ROOT" \
    --force
)