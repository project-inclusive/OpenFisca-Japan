# ベースイメージ: OpenFisca(バックエンド)が要求する Python 3.11
FROM python:3.11-bookworm

# 開発に使う OS パッケージ（git / エディタ / JSON整形 / 日本語コード変換 nkf / tmux 等）
RUN apt update && apt install -y \
    git \
    curl \
    vim \
    htop \
    jq \
    nkf \
    tmux \
    ncurses-term \
    locales

# devcontainer.json の LANG/LC_CTYPE(ja_JP.UTF-8)に対応するロケールを生成
RUN sed -i 's/^# *ja_JP.UTF-8 UTF-8/ja_JP.UTF-8 UTF-8/' /etc/locale.gen \
    && locale-gen ja_JP.UTF-8 \
    && update-locale LANG=ja_JP.UTF-8

# Docker CLI をインストール（ホストの docker.sock 経由で使う: docker-from-docker）
RUN curl -fsSL https://get.docker.com | sh

# Python の依存は uv で管理する（pyproject.toml / uv.lock）。
# フォーマッタ / リンタ（autopep8 / flake8 / ruff など）も dev 依存グループとして仮想環境に入る。
COPY --from=ghcr.io/astral-sh/uv:0.12.0 /uv /uvx /bin/

# 仮想環境はワークスペースの外（/opt/venv）に作る。ワークスペースはホストからの bind mount のため、
# その中の .venv はホスト側（OS が違う可能性がある）と共有されてしまう。
# PATH に入れておき、ターミナルから `openfisca` などをそのまま実行できるようにする。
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

# リポジトリを /app にコピーしてバックエンドをセットアップ
COPY . /app

# 依存インストール（テストが動く状態にする）。
# ここでの editable install はビルドコンテキストのコピー(/app)を指すため、実際の
# ワークスペース(${containerWorkspaceFolder})に対しては post-create.sh で入れ直す。
# `make build`（wheel 化して入れ直す）は実行しない。実行すると editable install が
# ビルド時点のコードのコピーで上書きされ、ソースを編集しても `openfisca test` /
# `make serve-dev` に反映されなくなる。
RUN make install

# フロントエンド(30000) / バックエンドAPI(50000) のポート
EXPOSE 30000
EXPOSE 50000

# 非 root の作業ユーザー user を作成（devcontainer.json の remoteUser=user に対応）。
# post-create.sh で user のまま（sudo なしで）editable install し直せるよう、仮想環境の所有者にする。
# make uninstall（uv venv --clear）は /opt/venv をディレクトリごと作り直すため、親の /opt も user の所有にする。
RUN useradd -m -s /bin/bash user && chown user:user /opt && chown -R user:user /opt/venv

# Backspace キーは端末によって BS(^H) を送るものと DEL(^?) を送るものがある。
# tty の erase 文字に依存せず両方効くよう、readline(bash 等)で双方を
# backward-delete-char にバインドしておく。
RUN printf '%s\n' \
    'set bind-tty-special-chars off' \
    '"\C-h": backward-delete-char' \
    '"\C-?": backward-delete-char' \
    >> /etc/inputrc

# ENTRYPOINT 用スクリプトを生成する。
# ホストの docker.sock の GID に合わせてグループを作成し user を追加することで、
# 非 root ユーザーでも docker コマンドが使えるようにしてから、本来のコマンドを exec する。
ARG NONROOT_USER=user
RUN echo "#!/bin/sh\n\
    sudoIf() { if [ \"\$(id -u)\" -ne 0 ]; then sudo \"\$@\"; else \"\$@\"; fi }\n\
    SOCKET_GID=\$(stat -c '%g' /var/run/docker.sock) \n\
    if [ \"${SOCKET_GID}\" != '0' ]; then\n\
    if [ \"\$(cat /etc/group | grep :\${SOCKET_GID}:)\" = '' ]; then sudoIf groupadd --gid \${SOCKET_GID} docker-host; fi \n\
    if [ \"\$(id ${NONROOT_USER} | grep -E \"groups=.*(=|,)\${SOCKET_GID}\(\")\" = '' ]; then sudoIf usermod -aG \${SOCKET_GID} ${NONROOT_USER}; fi\n\
    fi\n\
    exec \"\$@\"" > /usr/local/share/docker-init.sh \
    && chmod +x /usr/local/share/docker-init.sh

ENTRYPOINT [ "/usr/local/share/docker-init.sh" ]
# コンテナを常駐させる（中でプロセスを起動しなくても終了しないようにする）
CMD [ "sleep", "infinity" ]
