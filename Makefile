REPO_URL = git@github.com:yoshino-nya/blog.git

.PHONY: dev build preview deploy

dev:
	npm run dev

build:
	npm run build

preview:
	npm run preview

deploy: build
	@set -eu; \
	temp_git_dir=$$(mktemp -d); \
	trap 'rm -rf "$$temp_git_dir"' EXIT; \
	trap 'exit 1' HUP INT TERM; \
	git -C "$$temp_git_dir" init --quiet; \
	git --git-dir="$$temp_git_dir/.git" --work-tree="$(CURDIR)/dist" add --all; \
	git --git-dir="$$temp_git_dir/.git" --work-tree="$(CURDIR)/dist" \
		-c user.name="Deploy Bot" -c user.email="bot@localhost" commit -m "deploy"; \
	git --git-dir="$$temp_git_dir/.git" remote add origin "$(REPO_URL)"; \
	git --git-dir="$$temp_git_dir/.git" push --force origin HEAD:gh-pages
