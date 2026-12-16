.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara161 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara161 demo

grafico:
	./bin/ara161 grafico assets/grafico.svg

serve:
	./bin/ara161 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara161 grafico grafico-check.svg
	diff assets/grafico.svg grafico-check.svg
	rm -f grafico-check.svg
	./bin/ara161 demo > /dev/null
	./bin/ara161 avaliar exemplo/planilha.json > /dev/null

clean:
	rm -rf node_modules dist
