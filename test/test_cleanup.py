#!/usr/bin/env python3
"""
Test script for the cleanup_old_metadata_files function.
"""

import os
import tempfile
import time
from metadata_processing.metadata_utils import cleanup_old_metadata_files


def test_cleanup_old_metadata_files():
    """Test that old metadata and SVG files are cleaned up, keeping only the latest."""
    # Create a temporary directory
    with tempfile.TemporaryDirectory() as temp_dir:
        file_oid = "TEST_OID"

        # Create some test files with different timestamps
        # Simulate older files
        old_timestamp1 = "2025-10-16_10-00"
        old_timestamp2 = "2025-10-16_11-00"

        # Newer files
        new_timestamp = "2025-10-16_12-00"

        files_to_create = [
            f"{file_oid}_{old_timestamp1}_metadata.html",
            f"{file_oid}_{old_timestamp1}_metadata.json",
            f"{file_oid}_{old_timestamp1}.svg",
            f"{file_oid}_{old_timestamp2}_metadata.html",
            f"{file_oid}_{old_timestamp2}_metadata.json",
            f"{file_oid}_{old_timestamp2}.svg",
            f"{file_oid}_{new_timestamp}_metadata.html",
            f"{file_oid}_{new_timestamp}_metadata.json",
            f"{file_oid}_{new_timestamp}.svg",
        ]

        # Create the files
        for filename in files_to_create:
            filepath = os.path.join(temp_dir, filename)
            with open(filepath, "w") as f:
                f.write("test content")
            # Set modification time to simulate different ages
            if old_timestamp1 in filename:
                os.utime(
                    filepath, (time.time() - 3600, time.time() - 3600)
                )  # 1 hour ago
            elif old_timestamp2 in filename:
                os.utime(
                    filepath, (time.time() - 1800, time.time() - 1800)
                )  # 30 min ago
            # new_timestamp files keep current time (newest)

        print(f"Created test files in {temp_dir}:")
        for f in os.listdir(temp_dir):
            print(f"  {f}")

        # Run the cleanup
        cleanup_old_metadata_files(temp_dir, file_oid)

        # Check remaining files
        remaining_files = os.listdir(temp_dir)
        print(f"\nRemaining files after cleanup:")
        for f in remaining_files:
            print(f"  {f}")

        # Expected: only files with new_timestamp should remain
        expected_files = [
            f"{file_oid}_{new_timestamp}_metadata.html",
            f"{file_oid}_{new_timestamp}_metadata.json",
            f"{file_oid}_{new_timestamp}.svg",
        ]

        if set(remaining_files) == set(expected_files):
            print("\n✅ Test PASSED: Only newest files remain")
            return True
        else:
            print(f"\n❌ Test FAILED: Expected {expected_files}, got {remaining_files}")
            return False


if __name__ == "__main__":
    test_cleanup_old_metadata_files()
