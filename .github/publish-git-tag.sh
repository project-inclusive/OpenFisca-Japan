#! /usr/bin/env bash

git tag $(uv version --short)
git push --tags  # update the repository version
