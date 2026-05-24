"""Launcher script for claude-config-generator — delegates to src.app.main()."""

import sys
import os

# Ensure the project root is on sys.path so `import src` resolves
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from src.app import main

if __name__ == "__main__":
    main()
