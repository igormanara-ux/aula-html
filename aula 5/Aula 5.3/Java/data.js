// Catálogo do cardápio: id, name, price, category, spicy, img, desc, rating, reviews, addons?
// category: "principais" | "entradas" | "bebidas" | "sobremesas"
const IMG = (id) => `https://images.unsplash.com/photo-${id}?w=600&q=75&auto=format&fit=crop`;

const MENU_PRODUCTS = [
  /* ===== Pratos principais ===== */
  {
    id: 1, name: "Cheese Burger", price: 27.9, category: "principais", spicy: false,
    img: IMG("1568901346375-23c9450c58cd"), rating: 4.7, reviews: 214,
    desc: "Blend bovino de 160 g, queijo cheddar derretido, picles, cebola e molho da casa no pão brioche.",
    addons: [
      { name: "Queijo", price: 4 },
      { name: "Hambúrguer", price: 8 },
      { name: "Bacon", price: 5 }
    ]
  },
  {
    id: 2, name: "Spicy Chicken Burger", price: 32.9, category: "principais", spicy: true,
    img: IMG("1606755962773-d324e0a13086"), rating: 4.8, reviews: 120,
    desc: "Frango empanado crocante e apimentado, alface, tomate, cebola roxa e maionese de chipotle.",
    addons: [
      { name: "Queijo", price: 4 },
      { name: "Hambúrguer de Frango", price: 7 },
      { name: "Bacon", price: 5 }
    ]
  },
  {
    id: 3, name: "Double Bacon Monster", price: 39.9, category: "principais", spicy: false,
    img: IMG("1553979459-d2229ba7433b"), rating: 4.9, reviews: 302,
    desc: "Dois blends de 160 g, cheddar duplo, muito bacon crocante e barbecue defumado.",
    addons: [
      { name: "Queijo", price: 4 },
      { name: "Hambúrguer", price: 8 },
      { name: "Bacon Duplo", price: 7 }
    ]
  },
  {
    id: 4, name: "Costela Grill Burger", price: 42.0, category: "principais", spicy: false,
    img: IMG("1594212699903-ec8a3eca50f5"), rating: 4.8, reviews: 156,
    desc: "Costela bovina desfiada na brasa, queijo cheddar, cebola caramelizada e barbecue.",
    addons: [
      { name: "Queijo Cheddar", price: 4 },
      { name: "Costela Desfiada", price: 9 },
      { name: "Cebola Caramelizada", price: 3 }
    ]
  },
  {
    id: 5, name: "Veggie Smash", price: 31.5, category: "principais", spicy: false,
    img: IMG("1520072959219-c595dc870360"), rating: 4.6, reviews: 98,
    desc: "Hambúrguer vegetal smash, queijo, rúcula, tomate confit e maionese verde.",
    addons: [
      { name: "Queijo", price: 4 },
      { name: "Hambúrguer Futuro", price: 8 },
      { name: "Cogumelos", price: 5 }
    ]
  },
  {
    id: 6, name: "Pizza Pepperoni Artesanal", price: 45.0, category: "principais", spicy: true,
    img: IMG("1628840042765-356cda07504e"), rating: 4.8, reviews: 187,
    desc: "Massa de fermentação natural, molho de tomate italiano, muçarela e pepperoni levemente picante.",
    addons: [
      { name: "Borda Recheada", price: 8 },
      { name: "Pepperoni Extra", price: 6 },
      { name: "Queijo Extra", price: 5 }
    ]
  },
  {
    id: 7, name: "Pizza Quatro Queijos", price: 44.0, category: "principais", spicy: false,
    img: IMG("1513104890138-7c749659a591"), rating: 4.7, reviews: 143,
    desc: "Muçarela, gorgonzola, parmesão e provolone sobre massa artesanal assada no forno a lenha.",
    addons: [
      { name: "Borda Recheada", price: 8 },
      { name: "Gorgonzola Extra", price: 5 },
      { name: "Orégano Fresco", price: 2 }
    ]
  },
  {
    id: 8, name: "Parmegiana de Mignon com Fritas", price: 54.9, category: "principais", spicy: false,
    img: IMG("1632778149955-e80f8ceca2e8"), rating: 4.9, reviews: 265,
    desc: "Filé mignon empanado, molho de tomate artesanal, queijo gratinado e porção de fritas.",
    addons: [
      { name: "Molho Extra", price: 4 },
      { name: "Queijo Gratinado", price: 6 }
    ]
  },

  /* ===== Entradas ===== */
  {
    id: 9, name: "Batata Rústica com Alecrim", price: 16.0, category: "entradas", spicy: false,
    img: IMG("1573080496219-bb080dd4f877"), rating: 4.6, reviews: 132,
    desc: "Batatas com casca, assadas e finalizadas com alecrim, alho e sal grosso."
  },
  {
    id: 10, name: "Batata Cheddar e Bacon", price: 22.9, category: "entradas", spicy: false,
    img: IMG("1585109649139-366815a0d713"), rating: 4.8, reviews: 201,
    desc: "Fritas crocantes cobertas com cheddar cremoso e bacon em cubos."
  },
  {
    id: 11, name: "Onion Rings Crocantes", price: 18.0, category: "entradas", spicy: false,
    img: IMG("1639024471283-03518883512d"), rating: 4.5, reviews: 87,
    desc: "Anéis de cebola empanados na farinha panko, servidos com molho barbecue."
  },
  {
    id: 12, name: "Coxinhas Cremosas - 6 unid.", price: 19.9, category: "entradas", spicy: false,
    img: IMG("1625938145744-e380515399bf"), rating: 4.7, reviews: 176,
    desc: "Coxinhas de frango com catupiry, massa leve e casquinha bem crocante."
  },
  {
    id: 13, name: "Dadinhos de Tapioca com Geleia - 8 unid.", price: 21.5, category: "entradas", spicy: true,
    img: IMG("1541592106381-b31e9677c0e5"), rating: 4.8, reviews: 94,
    desc: "Dadinhos de tapioca com queijo coalho e geleia de pimenta artesanal."
  },
  {
    id: 14, name: "Sticks de Mussarela Empanados", price: 23.0, category: "entradas", spicy: false,
    img: IMG("1531749668029-2db88e4276c7"), rating: 4.6, reviews: 109,
    desc: "Palitos de muçarela empanados, dourados por fora e derretidos por dentro, com molho de tomate."
  },
  {
    id: 15, name: "Nuggets de Frango Artesanais - 8 unid.", price: 18.5, category: "entradas", spicy: false,
    img: IMG("1562967914-608f82629710"), rating: 4.5, reviews: 76,
    desc: "Peito de frango temperado e empanado na hora, com molho mostarda e mel."
  },
  {
    id: 16, name: "Nachos com Guacamole e Cheddar", price: 24.9, category: "entradas", spicy: true,
    img: IMG("1513456852971-30c0b8199d4d"), rating: 4.7, reviews: 118,
    desc: "Tortilhas crocantes, cheddar, guacamole, pico de gallo e jalapeños."
  },
  {
    id: 17, name: "Mini Pastéis de Carne e Queijo - 6 unid.", price: 19.0, category: "entradas", spicy: false,
    img: IMG("1601050690597-df0568f70950"), rating: 4.6, reviews: 92,
    desc: "Pastéis sequinhos e crocantes, metade de carne temperada e metade de queijo."
  },
  {
    id: 18, name: "Bolinhos de Costela Desfiada - 6 unid.", price: 23.5, category: "entradas", spicy: false,
    img: IMG("1608039829572-78524f79c4c7"), rating: 4.9, reviews: 140,
    desc: "Bolinhos de mandioca recheados com costela desfiada e queijo, com maionese de alho."
  },

  /* ===== Bebidas ===== */
  {
    id: 19, name: "Coca-Cola Lata 350ml", price: 6.5, category: "bebidas", spicy: false,
    img: IMG("1554866585-cd94860890b7"), rating: 4.9, reviews: 410,
    desc: "Refrigerante gelado em lata de 350 ml."
  },
  {
    id: 20, name: "Guaraná Antarctica Lata 350ml", price: 6.5, category: "bebidas", spicy: false,
    img: IMG("1625772299848-391b6a87d7b3"), rating: 4.8, reviews: 288,
    desc: "Refrigerante de guaraná gelado em lata de 350 ml."
  },
  {
    id: 21, name: "Água Mineral Sem Gás", price: 4.5, category: "bebidas", spicy: false,
    img: IMG("1548839140-29a749e1cf4d"), rating: 4.7, reviews: 95,
    desc: "Garrafa de água mineral natural sem gás, 500 ml."
  },
  {
    id: 22, name: "Água Mineral Com Gás", price: 5.0, category: "bebidas", spicy: false,
    img: IMG("1559839914-17aae19cec71"), rating: 4.6, reviews: 61,
    desc: "Garrafa de água mineral com gás, 500 ml."
  },
  {
    id: 23, name: "Suco Natural de Laranja 400ml", price: 9.5, category: "bebidas", spicy: false,
    img: IMG("1600271886742-f049cd451bba"), rating: 4.8, reviews: 154,
    desc: "Laranjas espremidas na hora, sem açúcar e sem conservantes."
  },
  {
    id: 24, name: "Suco Natural de Limão 400ml", price: 9.5, category: "bebidas", spicy: false,
    img: IMG("1621263764928-df1444c5e859"), rating: 4.7, reviews: 102,
    desc: "Limonada natural batida com gelo e um toque de hortelã."
  },
  {
    id: 25, name: "Soda Italiana Frutas Vermelhas", price: 12.5, category: "bebidas", spicy: false,
    img: IMG("1497534446932-c925b458314e"), rating: 4.8, reviews: 83,
    desc: "Água com gás, xarope de frutas vermelhas e muito gelo."
  },
  {
    id: 26, name: "Cerveja Long Neck Premium", price: 9.9, category: "bebidas", spicy: false,
    img: IMG("1608270586620-248524c67de9"), rating: 4.7, reviews: 133,
    desc: "Cerveja puro malte long neck 355 ml, bem gelada. Venda para maiores de 18 anos."
  },

  /* ===== Sobremesas ===== */
  {
    id: 27, name: "Brownie com Sorvete de Creme", price: 18.0, category: "sobremesas", spicy: false,
    img: IMG("1606313564200-e75d5e30476c"), rating: 4.9, reviews: 221,
    desc: "Brownie de chocolate meio amargo quentinho com bola de sorvete de creme."
  },
  {
    id: 28, name: "Petit Gâteau de Chocolate", price: 21.9, category: "sobremesas", spicy: false,
    img: IMG("1624353365286-3f8d62daad51"), rating: 4.8, reviews: 176,
    desc: "Bolinho quente com recheio cremoso de chocolate e sorvete de baunilha."
  },
  {
    id: 29, name: "Pudim de Leite Condensado", price: 12.0, category: "sobremesas", spicy: false,
    img: IMG("1528975604071-b4dc52a2d18c"), rating: 4.9, reviews: 198,
    desc: "Pudim lisinho, sem furinhos, com calda de caramelo."
  },
  {
    id: 30, name: "Milkshake de Ovomaltine 400ml", price: 16.9, category: "sobremesas", spicy: false,
    img: IMG("1572490122747-3968b75cc699"), rating: 4.8, reviews: 167,
    desc: "Sorvete de creme batido com Ovomaltine crocante e chantilly."
  },
  {
    id: 31, name: "Taça de Banoffe com Doce de Leite", price: 17.5, category: "sobremesas", spicy: false,
    img: IMG("1488477181946-6428a0291777"), rating: 4.7, reviews: 88,
    desc: "Camadas de biscoito, doce de leite, banana fresca e chantilly com canela."
  }
];
