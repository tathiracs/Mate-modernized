"""Read-only checks of the configured providers. Never prints keys or row data."""
import json
import sys
import os
import subprocess
import tempfile
import uuid
import tomllib
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

root = Path(__file__).resolve().parents[1]
config = tomllib.loads((root / 'backend/Config.toml').read_text())
failures = []


def get_json(url, headers=None):
    with urlopen(Request(url, headers=headers or {}), timeout=15) as response:
        return json.load(response)


def check(label, action):
    try:
        detail = action()
        print(f'PASS {label}: {detail}')
    except HTTPError as error:
        failures.append(label)
        print(f'FAIL {label}: HTTP {error.code}')
    except URLError as error:
        failures.append(label)
        print(f'FAIL {label}: connection unavailable ({type(error.reason).__name__})')
    except Exception as error:
        failures.append(label)
        print(f'FAIL {label}: {error}')


def check_oidc():
    base_url = config['asgardeoIssuer'].removesuffix('/oauth2/token')
    discovery = get_json(base_url + '/oauth2/token/.well-known/openid-configuration')
    if discovery['issuer'] != config['asgardeoIssuer']:
        raise ValueError('configured issuer differs from discovery')
    if discovery['jwks_uri'] != config['asgardeoJwksUrl']:
        raise ValueError('configured JWKS URL differs from discovery')
    get_json(discovery['jwks_uri'])
    return 'issuer and JWKS match discovery'


supabase_url = config['supabaseUrl'].rstrip('/')
supabase_key = config['supabaseServiceRoleKey']
headers = {'apikey': supabase_key}
# Modern sb_secret keys authenticate through apikey, not the JWT Bearer scheme.
if not supabase_key.startswith('sb_secret_'):
    headers['Authorization'] = 'Bearer ' + supabase_key


def check_bucket():
    bucket = get_json(supabase_url + '/storage/v1/bucket/' + config['storageBucket'], headers)
    if not bucket.get('public'):
        raise ValueError('materials bucket must be public for the configured download URLs')
    return 'public bucket exists'


def check_model():
    model = config.get('geminiModel', 'gemini-3.6-flash')
    get_json('https://generativelanguage.googleapis.com/v1beta/models/' + model,
             {'x-goog-api-key': config['geminiApiKey']})
    return 'configured model is accessible (no generation requested)'


check('Asgardeo discovery', check_oidc)
check('Supabase Storage', check_bucket)
def check_signed_upload():
    path = 'uploads/verification/' + uuid.uuid4().hex + '_probe.pdf'
    request = Request(supabase_url + '/storage/v1/object/upload/sign/' + config['storageBucket'] + '/' + path,
                      data=b'{}', headers={**headers, 'Content-Type': 'application/json'}, method='POST')
    with urlopen(request, timeout=15) as response:
        result = json.load(response)
    if not isinstance(result.get('url'), str):
        raise ValueError('no signed upload URL returned')
    return 'signed URL generated; no file uploaded'


check('Supabase signed upload', check_signed_upload)
# Verify the database directly, using the same PostgreSQL role as Ballerina.
# Supabase REST grants are deliberately not required by this architecture.
with tempfile.TemporaryDirectory(prefix='mate-schema-check-') as workdir:
    env = os.environ.copy()
    env['BAL_CONFIG_DATA'] = '\n'.join(key + ' = ' + json.dumps(config[key])
                                      for key in ['dbHost', 'dbPort', 'dbName', 'dbUser', 'dbPassword'])
    result = subprocess.run(['bal', 'run', '--offline', str(root / 'scripts/check_database.bal')],
                            cwd=workdir, env=env, text=True, capture_output=True)
    for line in result.stdout.splitlines():
        if line.startswith(('PASS ', 'FAIL ')):
            print(line)
    if result.returncode:
        failures.append('PostgreSQL schema')
        print('FAIL PostgreSQL schema: connection or schema check failed; verify backend/Config.toml')
check('Gemini model', check_model)
sys.exit(bool(failures))
