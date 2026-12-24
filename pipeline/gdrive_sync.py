"""
Google Drive 동기화 파이프라인

로컬 문제은행 및 NotebookLM 패키지를 Google Drive로 자동 동기화합니다.
- Google Drive 데스크톱 가상 드라이브(G:\\) 자동 감지 및 고속 미러링
- Google Drive API (OAuth 2.0 / Service Account) 업로드 지원
"""

import os
import sys
import shutil
import glob
from pathlib import Path

DEFAULT_PACKAGES_DIR = r'E:\Claude\data\문제은행\전기기사\notebooklm_packages'
DEFAULT_BANK_DIR = r'E:\Claude\data\문제은행\전기기사'

def find_local_gdrive_path():
    """로컬 PC에서 Google Drive 데스크톱 마운트 경로를 자동으로 탐색합니다."""
    candidates = [
        r'G:\내 드라이브',
        r'G:\My Drive',
        'G:\\',
        os.path.expanduser(r'~\Google Drive'),
        os.path.expanduser(r'~\GoogleDrive'),
        os.path.expanduser(r'~\My Drive')
    ]
    
    for path in candidates:
        if os.path.exists(path):
            return path
            
    # Check all logical drives for "Google Drive" or "My Drive"
    for drive_letter in "DEFGHIJKLMNO":
        root = f"{drive_letter}:\\"
        if os.path.exists(root):
            for sub in ['내 드라이브', 'My Drive']:
                p = os.path.join(root, sub)
                if os.path.exists(p):
                    return p
    return None

def sync_to_local_gdrive(source_dir=DEFAULT_PACKAGES_DIR, gdrive_subfolder='문제은행/전기기사'):
    """Google Drive 데스크톱 폴더로 동기화합니다."""
    gdrive_root = find_local_gdrive_path()
    if not gdrive_root:
        return False, "Google Drive 데스크톱 마운트 경로(예: G:\\내 드라이브)를 찾을 수 없습니다."
        
    target_dir = os.path.join(gdrive_root, *gdrive_subfolder.split('/'))
    os.makedirs(target_dir, exist_ok=True)
    
    synced_files = []
    for item in os.listdir(source_dir):
        s = os.path.join(source_dir, item)
        d = os.path.join(target_dir, item)
        if os.path.isfile(s):
            shutil.copy2(s, d)
            synced_files.append(item)
        elif os.path.isdir(s):
            if os.path.exists(d):
                shutil.rmtree(d)
            shutil.copytree(s, d)
            synced_files.append(item)
            
    return True, f"Google Drive 동기화 완료: {target_dir} ({len(synced_files)}개 항목)"

def sync_via_api(credentials_file, source_dir=DEFAULT_PACKAGES_DIR, folder_name='전기기사_문제은행'):
    """Google Drive API (v3)를 통해 소스 번들들을 클라우드 폴더로 업로드합니다."""
    try:
        from google.oauth2 import service_account
        from googleapiclient.discovery import build
        from googleapiclient.http import MediaFileUpload
    except ImportError:
        return False, "google-api-python-client 또는 google-auth가 설치되어 있지 않습니다."
        
    if not os.path.exists(credentials_file):
        return False, f"자격증명 파일을 찾을 수 없습니다: {credentials_file}"

    # Connect to Drive API
    try:
        creds = service_account.Credentials.from_service_account_file(
            credentials_file, scopes=['https://www.googleapis.com/auth/drive']
        )
        service = build('drive', 'v3', credentials=creds)
        
        # Search or create folder
        query = f"name='{folder_name}' and mimeType='application/vnd.google-apps.folder' and trashed=false"
        results = service.files().list(q=query, spaces='drive', fields='files(id, name)').execute()
        items = results.get('files', [])
        
        if not items:
            folder_metadata = {'name': folder_name, 'mimeType': 'application/vnd.google-apps.folder'}
            folder = service.files().create(body=folder_metadata, fields='id').execute()
            folder_id = folder.get('id')
        else:
            folder_id = items[0]['id']
            
        uploaded = []
        for f in os.listdir(source_dir):
            fp = os.path.join(source_dir, f)
            if not os.path.isfile(fp):
                continue
            media = MediaFileUpload(fp, resumable=True)
            file_meta = {'name': f, 'parents': [folder_id]}
            service.files().create(body=file_meta, media_body=media, fields='id').execute()
            uploaded.append(f)
            
        return True, f"Google Drive API 업로드 완료 ({len(uploaded)}개 파일)"
    except Exception as e:
        return False, f"API 업로드 에러: {e}"

if __name__ == '__main__':
    print("Google Drive 경로 탐색 중...")
    found = find_local_gdrive_path()
    if found:
        print(f"Google Drive 감지됨: {found}")
        ok, msg = sync_to_local_gdrive()
        print(msg)
    else:
        print("Google Drive 데스크톱이 아직 실행되지 않았거나 마운트되지 않았습니다.")
        print(f"동기화 대상 준비 폴더: {DEFAULT_PACKAGES_DIR}")
