import pkg_resources
import subprocess

# Alle installierten Pakete abrufen
installed_packages = {pkg.key for pkg in pkg_resources.working_set}

# `pipdeptree` ausführen, um Abhängigkeiten zu analysieren
result = subprocess.run(["pipdeptree", "--warn", "silence"], capture_output=True, text=True)
dependency_tree = result.stdout.lower()

# Pakete identifizieren, die von nichts anderem benötigt werden
unused_packages = [pkg for pkg in installed_packages if pkg not in dependency_tree]

print("📌 Ungenutzte oder eigenständige Pakete:")
for pkg in sorted(unused_packages):
    print(f"- {pkg}")

# Automatisch entfernen (NUR falls du sicher bist)
# subprocess.run(["pip", "uninstall", "-y"] + unused_packages)
