@echo off
echo Restoring KITVERSE to checkpoint: jailer...
git reset --hard jailer
git clean -fd
echo Restored successfully to jailer!
pause
