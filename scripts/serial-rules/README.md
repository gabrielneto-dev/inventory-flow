# Regras de serial: como foram medidas

Ferramentas usadas em 16/12/2026 para escolher as regras de serial dos grupos IV - Tablet's e IV - Notebook's
(`CTX-FCT-20261216-serial-identification-groups`). A base (30 planilhas do inventário anterior) fica em
`inventário completo/`, que **não** vai para o repositório (dados reais).

```bash
python3 -m venv /tmp/venv && /tmp/venv/bin/pip install openpyxl
/tmp/venv/bin/python -I scripts/serial-rules/extract_base.py "inventário completo" /tmp/base.json
python3 -I scripts/serial-rules/check_rules.py /tmp/base.json
```

- `extract_base.py`: lê as abas "Equipamentos de Hardware" e "TVs e Educatrons" de cada planilha e grava um JSON local.
- `check_rules.py`: para cada regra candidata, mostra quantos seriais casam (n), o acerto contra o cadastro dos técnicos e a cobertura.
  A lista `R` é a dos candidatos testados (inclui os descartados `4AK`, `0A2`, `T6`, `1UL` e o `4AL` ainda junto);
  as regras em produção estão no nó Validador do IV - Inventário.
- Critério para entrar em produção: acerto ≥ 75% **e** mais de 10 casos (`CTX-DEC-20261216-serial-rule-criteria`).
- Não gravar a saída em arquivos do repositório: ela pode listar prefixos de serial reais.
