ALTER TABLE produtos ALTER COLUMN emoji SET DEFAULT '🍰';

UPDATE produtos
SET emoji = CASE
    WHEN LOWER(categoria) = 'bolos' THEN '🎂'
    WHEN LOWER(categoria) = 'bebidas' THEN '🥤'
    WHEN LOWER(nome) LIKE '%split%' OR LOWER(nome) LIKE '%sorvete%' THEN '🍨'
    WHEN LOWER(nome) LIKE '%calda%' THEN '🍫'
    ELSE '🥧'
END
WHERE emoji = '🍌' OR emoji IS NULL;

UPDATE produtos
SET descricao = 'Camadas crocantes de biscoito, frutas frescas selecionadas, doce de leite artesanal e cobertura de toffee dourado.'
WHERE nome LIKE 'Banoffee Suprema%';

UPDATE produtos
SET descricao = 'Massa fofinha com especiarias, recheio cremoso de caramelo artesanal e toque de canela.'
WHERE nome LIKE 'Bolo de Banana Caramelizada%';
