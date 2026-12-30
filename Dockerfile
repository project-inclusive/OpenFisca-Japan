# docker-compose の openfisca サービス（開発用）で使うイメージ。
# 本番/Cloud Run 向けのイメージは Dockerfile_cloud を参照。
FROM python:3.11-bullseye
USER root

# Python の依存は uv で管理する（pyproject.toml / uv.lock）。
COPY --from=ghcr.io/astral-sh/uv:0.12.0 /uv /uvx /bin/

# 仮想環境は /app の外（/opt/venv）に作る。docker-compose で /app にホストのソースを
# bind mount するため、/app/.venv に作るとホスト側のディレクトリで隠れてしまう
# （ホストに .venv があればそれが見え、OS が違えば動かない）。
# PATH に入れておき、コンテナ内では `openfisca` などをそのまま実行できるようにする。
ENV UV_PROJECT_ENVIRONMENT=/opt/venv \
    UV_LINK_MODE=copy \
    UV_COMPILE_BYTECODE=1 \
    UV_PYTHON_DOWNLOADS=never \
    VIRTUAL_ENV=/opt/venv \
    PATH=/opt/venv/bin:$PATH

WORKDIR /app

# 依存関係のみをインストールしたレイヤーを作ることで再ビルド時の時間を短縮する。
# (ソースコードのみ修正した場合、依存関係インストールのレイヤーは再ビルド不要)
COPY pyproject.toml uv.lock .python-version /app/
RUN uv sync --locked --no-install-project

COPY . /app

# 開発用イメージなので editable install（make install）だけを行い、make build は実行しない。
# make build は wheel を作って入れ直すため、editable install が
# 「ビルド時点のコードのコピー」で上書きされてしまう。そうなると /app に bind mount した
# ホスト側のソースを編集しても import 先が変わらず、ホットリロードが一切効かなくなる。
# 「配布物と同じ wheel に対してテストする」ビルドは CI が担当する。
RUN make install

# 非 root の user でも依存の追加（uv add / make install）ができるよう、仮想環境の所有者にする
# make uninstall（uv venv --clear）は /opt/venv をディレクトリごと作り直すため、親の /opt も user の所有にする
RUN useradd -m user && chown user:user /opt && chown -R user:user /opt/venv
USER user

EXPOSE 50000

CMD ["bash"]
