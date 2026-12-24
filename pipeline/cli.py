"""
quiz_service 통합 파이프라인 CLI

comcbt 기출문제 수집, NotebookLM 번들 패키징, Google Drive 동기화, MCP 상태 관리를 단일 CLI로 실행합니다.
"""

import sys
import os
import argparse

from .packager import create_notebooklm_bundles
from .gdrive_sync import sync_to_local_gdrive, find_local_gdrive_path

def main():
    parser = argparse.ArgumentParser(description="quiz_service & NotebookLM 데이터 파이프라인")
    subparsers = parser.add_subparsers(dest="command", help="실행할 명령")

    # package
    subparsers.add_parser("package", help="NotebookLM용 최적화 소스 번들 생성")

    # sync
    sync_parser = subparsers.add_parser("sync", help="Google Drive로 기출 패키지 동기화")
    sync_parser.add_argument("--gdrive-path", help="Google Drive 경로 직접 지정")

    # mcp
    subparsers.add_parser("mcp-status", help="NotebookLM MCP 설정 상태 확인")

    args = parser.parse_args()

    if args.command == "package":
        print("=== NotebookLM 최적화 소스 번들 생성 시작 ===")
        bundles = create_notebooklm_bundles()
        print(f"완료! 생성된 번들 파일 수: {len(bundles)}")

    elif args.command == "sync":
        print("=== Google Drive 동기화 시작 ===")
        gdrive = args.gdrive_path or find_local_gdrive_path()
        if gdrive:
            ok, msg = sync_to_local_gdrive()
            print(msg)
        else:
            print("Google Drive 데스크톱 경로(G:\\)가 감지되지 않았습니다.")
            print("패키징된 파일 경로: E:\\Claude\\data\\문제은행\\전기기사\\notebooklm_packages\\")
            print("위 폴더의 PDF/MD 파일들을 Google Drive 또는 NotebookLM에 직접 업로드하세요.")

    elif args.command == "mcp-status":
        print("=== NotebookLM MCP 연동 상태 ===")
        mcp_json = r"E:\Claude\.mcp.json"
        if os.path.exists(mcp_json):
            with open(mcp_json, 'r', encoding='utf-8') as f:
                print(".mcp.json 설정 내용:")
                print(f.read())
        print("NotebookLM 로그인 상태 확인 방법: python -m notebooklm.notebooklm_cli status")

    else:
        parser.print_help()

if __name__ == "__main__":
    main()
