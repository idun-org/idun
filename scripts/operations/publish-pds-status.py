#!/usr/bin/env python3
"""Publish an allowlisted operational snapshot, never PDS account data or keys."""
import datetime
import grp
import json
import os
import pathlib
import socket
import ssl
import subprocess
import tempfile
import urllib.request

root = pathlib.Path('/var/lib/idun-pds-operations')
backup = json.loads((root / 'offsite-verified.json').read_text())
size = json.loads((root / 'storage-size-verified.json').read_text())
archive = pathlib.Path('/opt/idun-pds/backups') / pathlib.Path(backup['archive']).name
assert archive.is_file() and not archive.is_symlink()
def iso(timestamp):
    return datetime.datetime.fromtimestamp(timestamp, datetime.timezone.utc).isoformat()
healthy = False
try:
    with urllib.request.urlopen('http://127.0.0.1:2583/xrpc/_health', timeout=3) as response:
        healthy = response.status == 200
except Exception:
    pass
checks_passed = False
try:
    checks_passed = True
    for unit in ['idun-pds-backup.service', 'idun-pds-monitor.service']:
        output = subprocess.check_output(['systemctl', 'show', unit, '-p', 'LoadState', '-p', 'Result', '-p', 'ExecMainStatus'], text=True, timeout=5)
        fields = dict(line.split('=', 1) for line in output.splitlines())
        checks_passed = checks_passed and fields.get('LoadState') == 'loaded' and fields.get('Result') == 'success' and fields.get('ExecMainStatus') == '0'
except Exception:
    checks_passed = False
expires = None
try:
    with socket.create_connection(('pds.idun.org', 443), timeout=5) as raw:
        with ssl.create_default_context().wrap_socket(raw, server_hostname='pds.idun.org') as stream:
            expires = iso(ssl.cert_time_to_seconds(stream.getpeercert()['notAfter']))
except Exception:
    pass
mount = subprocess.check_output(['docker', 'volume', 'inspect', '--format', '{{.Mountpoint}}', 'idun-pds-data'], text=True, timeout=10).strip()
disk = os.statvfs(mount)
assert disk.f_blocks > 0
snapshot = {
    'version': 1,
    'generatedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(),
    'healthy': healthy,
    'checksPassed': checks_passed,
    'backup': {'createdAt': iso(archive.stat().st_mtime), 'verifiedAt': iso(backup['verified_at'])},
    'storage': {'bucket': backup['bucket'], 'region': 'fsn1', 'bytes': size['bytes'], 'objects': size['count_including_old_versions'], 'checkedAt': iso(size['checked_at'])},
    'disk': {'usedPercent': round((1 - disk.f_bavail / disk.f_blocks) * 100, 1)},
    'tls': {'expiresAt': expires},
    'alertsConfigured': pathlib.Path('/etc/idun-pds/alerts.json').is_file(),
}
folder = pathlib.Path('/var/lib/idun-pds-status')
folder.mkdir(mode=0o750, exist_ok=True)
group = grp.getgrnam('caddy').gr_gid
os.chown(folder, 0, group)
os.chmod(folder, 0o750)
path = None
try:
    with tempfile.NamedTemporaryFile(mode='w', dir=folder, prefix='.status-', delete=False) as stream:
        path = pathlib.Path(stream.name)
        os.fchmod(stream.fileno(), 0o640)
        os.fchown(stream.fileno(), 0, group)
        json.dump(snapshot, stream)
        stream.flush()
        os.fsync(stream.fileno())
    path.replace(folder / 'status.json')
finally:
    if path:
        path.unlink(missing_ok=True)
print('Allowlisted PDS operational status published')
