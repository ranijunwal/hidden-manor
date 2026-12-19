// Single list of all objects used in Hidden Manor (105 unique objects for Levels 1 to 10).
// Add your own PNG files to the "images" folder matching these paths.
// If any PNG file is missing, the game automatically displays its emoji instead.
const GAME_OBJECTS = [
  { id: 'croissant', name: 'Croissant', group: 'bakery', image: 'images/croissant.png', emoji: '🥐' },
  { id: 'baguette', name: 'Baguette', group: 'bakery', image: 'images/baguette.png', emoji: '🥖' },
  { id: 'pretzel', name: 'Pretzel', group: 'bakery', image: 'images/pretzel.png', emoji: '🥨' },
  { id: 'cheese', name: 'Cheese', group: 'bakery', image: 'images/cheese.png', emoji: '🧀' },
  { id: 'gelato', name: 'Gelato', group: 'sweet', image: 'images/gelato.png', emoji: '🍨' },
  { id: 'pizza', name: 'Pizza', group: 'savory', image: 'images/pizza.png', emoji: '🍕' },
  { id: 'pasta', name: 'Pasta', group: 'savory', image: 'images/pasta.png', emoji: '🍝' },
  { id: 'waffle', name: 'Waffle', group: 'bakery', image: 'images/waffle.png', emoji: '🧇' },
  { id: 'pancakes', name: 'Crepes', group: 'bakery', image: 'images/pancakes.png', emoji: '🥞' },
  { id: 'pie', name: 'Tart', group: 'bakery', image: 'images/pie.png', emoji: '🥧' },
  { id: 'cupcake', name: 'Pastry', group: 'sweet', image: 'images/cupcake.png', emoji: '🧁' },
  { id: 'donut', name: 'Donut', group: 'sweet', image: 'images/donut.png', emoji: '🍩' },
  { id: 'cookie', name: 'Biscuit', group: 'bakery', image: 'images/cookie.png', emoji: '🍪' },
  { id: 'chocolate', name: 'Chocolate', group: 'sweet', image: 'images/chocolate.png', emoji: '🍫' },
  { id: 'honey', name: 'Honey', group: 'sweet', image: 'images/honey.png', emoji: '🍯' },
  { id: 'teapot', name: 'Teapot', group: 'cafe', image: 'images/teapot.png', emoji: '🫖' },
  { id: 'cup', name: 'Espresso', group: 'cafe', image: 'images/cup.png', emoji: '☕' },
  { id: 'apple', name: 'Apple', group: 'fruit', image: 'images/apple.png', emoji: '🍎' },
  { id: 'pear', name: 'Pear', group: 'fruit', image: 'images/pear.png', emoji: '🍐' },
  { id: 'grapes', name: 'Grapes', group: 'fruit', image: 'images/grapes.png', emoji: '🍇' },
  { id: 'cherries', name: 'Cherries', group: 'fruit', image: 'images/cherries.png', emoji: '🍒' },
  { id: 'strawberry', name: 'Berry', group: 'fruit', image: 'images/strawberry.png', emoji: '🍓' },
  { id: 'lemon', name: 'Lemon', group: 'fruit', image: 'images/lemon.png', emoji: '🍋' },
  { id: 'orange', name: 'Orange', group: 'fruit', image: 'images/orange.png', emoji: '🍊' },
  { id: 'peach', name: 'Peach', group: 'fruit', image: 'images/peach.png', emoji: '🍑' },
  { id: 'banana', name: 'Banana', group: 'fruit', image: 'images/banana.png', emoji: '🍌' },
  { id: 'watermelon', name: 'Melon', group: 'fruit', image: 'images/watermelon.png', emoji: '🍉' },
  { id: 'carrot', name: 'Carrot', group: 'savory', image: 'images/carrot.png', emoji: '🥕' },
  { id: 'olive', name: 'Salad', group: 'savory', image: 'images/olive.png', emoji: '🥗' },
  { id: 'violin', name: 'Violin', group: 'music', image: 'images/violin.png', emoji: '🎻' },
  { id: 'accordion', name: 'Accordion', group: 'music', image: 'images/accordion.png', emoji: '🪗' },
  { id: 'trumpet', name: 'Trumpet', group: 'music', image: 'images/trumpet.png', emoji: '🎺' },
  { id: 'guitar', name: 'Guitar', group: 'music', image: 'images/guitar.png', emoji: '🎸' },
  { id: 'drum', name: 'Drum', group: 'music', image: 'images/drum.png', emoji: '🥁' },
  { id: 'palette', name: 'Palette', group: 'art', image: 'images/palette.png', emoji: '🎨' },
  { id: 'paintbrush', name: 'Brush', group: 'art', image: 'images/paintbrush.png', emoji: '🖌️' },
  { id: 'theater', name: 'Masks', group: 'art', image: 'images/theater.png', emoji: '🎭' },
  { id: 'camera', name: 'Camera', group: 'art', image: 'images/camera.png', emoji: '📷' },
  { id: 'film', name: 'Cinema', group: 'art', image: 'images/film.png', emoji: '🎞️' },
  { id: 'compass', name: 'Compass', group: 'antique', image: 'images/compass.png', emoji: '🧭' },
  { id: 'map', name: 'Map', group: 'travel', image: 'images/map.png', emoji: '🗺️' },
  { id: 'globe', name: 'Globe', group: 'study', image: 'images/globe.png', emoji: '🌍' },
  { id: 'telescope', name: 'Spyglass', group: 'antique', image: 'images/telescope.png', emoji: '🔭' },
  { id: 'magnifying', name: 'Lens', group: 'study', image: 'images/magnifying.png', emoji: '🔍' },
  { id: 'key', name: 'Old Key', group: 'antique', image: 'images/key.png', emoji: '🗝️' },
  { id: 'lock', name: 'Padlock', group: 'antique', image: 'images/lock.png', emoji: '🔒' },
  { id: 'clock', name: 'Clock', group: 'antique', image: 'images/clock.png', emoji: '🕰️' },
  { id: 'watch', name: 'Watch', group: 'antique', image: 'images/watch.png', emoji: '⌚' },
  { id: 'hourglass', name: 'Hourglass', group: 'antique', image: 'images/hourglass.png', emoji: '⏳' },
  { id: 'candle', name: 'Lantern', group: 'cafe', image: 'images/candle.png', emoji: '🕯️' },
  { id: 'bulb', name: 'Bulb', group: 'cafe', image: 'images/bulb.png', emoji: '💡' },
  { id: 'bell', name: 'Bell', group: 'antique', image: 'images/bell.png', emoji: '🔔' },
  { id: 'glasses', name: 'Glasses', group: 'fashion', image: 'images/glasses.png', emoji: '👓' },
  { id: 'sunglasses', name: 'Shades', group: 'fashion', image: 'images/sunglasses.png', emoji: '🕶️' },
  { id: 'hat', name: 'Top Hat', group: 'fashion', image: 'images/hat.png', emoji: '🎩' },
  { id: 'crown', name: 'Crown', group: 'royal', image: 'images/crown.png', emoji: '👑' },
  { id: 'scarf', name: 'Scarf', group: 'fashion', image: 'images/scarf.png', emoji: '🧣' },
  { id: 'gloves', name: 'Gloves', group: 'fashion', image: 'images/gloves.png', emoji: '🧤' },
  { id: 'boot', name: 'Boot', group: 'fashion', image: 'images/boot.png', emoji: '🥾' },
  { id: 'umbrella', name: 'Umbrella', group: 'fashion', image: 'images/umbrella.png', emoji: '☂️' },
  { id: 'luggage', name: 'Suitcase', group: 'travel', image: 'images/luggage.png', emoji: '🧳' },
  { id: 'backpack', name: 'Satchel', group: 'travel', image: 'images/backpack.png', emoji: '🎒' },
  { id: 'handbag', name: 'Handbag', group: 'fashion', image: 'images/handbag.png', emoji: '👜' },
  { id: 'book', name: 'Book', group: 'study', image: 'images/book.png', emoji: '📖' },
  { id: 'notebook', name: 'Journal', group: 'study', image: 'images/notebook.png', emoji: '📓' },
  { id: 'letter', name: 'Postcard', group: 'study', image: 'images/letter.png', emoji: '✉️' },
  { id: 'quill', name: 'Pen', group: 'study', image: 'images/quill.png', emoji: '🖋️' },
  { id: 'scissors', name: 'Scissors', group: 'study', image: 'images/scissors.png', emoji: '✂️' },
  { id: 'paperclip', name: 'Clip', group: 'study', image: 'images/paperclip.png', emoji: '📎' },
  { id: 'bicycle', name: 'Bicycle', group: 'travel', image: 'images/bicycle.png', emoji: '🚲' },
  { id: 'vespa', name: 'Scooter', group: 'travel', image: 'images/vespa.png', emoji: '🛵' },
  { id: 'train', name: 'Tram', group: 'travel', image: 'images/train.png', emoji: '🚋' },
  { id: 'sailboat', name: 'Sailboat', group: 'travel', image: 'images/sailboat.png', emoji: '⛵' },
  { id: 'car', name: 'Vintage Car', group: 'travel', image: 'images/car.png', emoji: '🚗' },
  { id: 'balloon', name: 'Balloon', group: 'toy', image: 'images/balloon.png', emoji: '🎈' },
  { id: 'kite', name: 'Kite', group: 'toy', image: 'images/kite.png', emoji: '🪁' },
  { id: 'teddy', name: 'Teddy', group: 'toy', image: 'images/teddy.png', emoji: '🧸' },
  { id: 'chess', name: 'Chess', group: 'toy', image: 'images/chess.png', emoji: '♟️' },
  { id: 'dice', name: 'Dice', group: 'toy', image: 'images/dice.png', emoji: '🎲' },
  { id: 'football', name: 'Football', group: 'toy', image: 'images/football.png', emoji: '⚽' },
  { id: 'trophy', name: 'Trophy', group: 'royal', image: 'images/trophy.png', emoji: '🏆' },
  { id: 'medal', name: 'Medal', group: 'royal', image: 'images/medal.png', emoji: '🏅' },
  { id: 'diamond', name: 'Gem', group: 'royal', image: 'images/diamond.png', emoji: '💎' },
  { id: 'ring', name: 'Ring', group: 'royal', image: 'images/ring.png', emoji: '💍' },
  { id: 'coin', name: 'Coin', group: 'royal', image: 'images/coin.png', emoji: '🪙' },
  { id: 'gift', name: 'Gift', group: 'sweet', image: 'images/gift.png', emoji: '🎁' },
  { id: 'tulip', name: 'Tulip', group: 'nature', image: 'images/tulip.png', emoji: '🌷' },
  { id: 'rose', name: 'Rose', group: 'nature', image: 'images/rose.png', emoji: '🌹' },
  { id: 'sunflower', name: 'Sunflower', group: 'nature', image: 'images/sunflower.png', emoji: '🌻' },
  { id: 'bouquet', name: 'Bouquet', group: 'nature', image: 'images/bouquet.png', emoji: '💐' },
  { id: 'leaf', name: 'Leaf', group: 'nature', image: 'images/leaf.png', emoji: '🍁' },
  { id: 'clover', name: 'Clover', group: 'nature', image: 'images/clover.png', emoji: '🍀' },
  { id: 'mushroom', name: 'Mushroom', group: 'nature', image: 'images/mushroom.png', emoji: '🍄' },
  { id: 'butterfly', name: 'Butterfly', group: 'nature', image: 'images/butterfly.png', emoji: '🦋' },
  { id: 'ladybug', name: 'Ladybug', group: 'nature', image: 'images/ladybug.png', emoji: '🐞' },
  { id: 'swan', name: 'Swan', group: 'nature', image: 'images/swan.png', emoji: '🦢' },
  { id: 'owl', name: 'Owl', group: 'nature', image: 'images/owl.png', emoji: '🦉' },
  { id: 'cat', name: 'Cat', group: 'nature', image: 'images/cat.png', emoji: '🐈' },
  { id: 'dog', name: 'Dog', group: 'nature', image: 'images/dog.png', emoji: '🐕' },
  { id: 'star', name: 'Star', group: 'sky', image: 'images/star.png', emoji: '⭐' },
  { id: 'sun', name: 'Sun', group: 'sky', image: 'images/sun.png', emoji: '🌞' },
  { id: 'moon', name: 'Moon', group: 'sky', image: 'images/moon.png', emoji: '🌙' },
  { id: 'rainbow', name: 'Rainbow', group: 'sky', image: 'images/rainbow.png', emoji: '🌈' },
  { id: 'castle', name: 'Castle', group: 'royal', image: 'images/castle.png', emoji: '🏰' },
  { id: 'fountain', name: 'Fountain', group: 'royal', image: 'images/fountain.png', emoji: '⛲' }
];

// Cache image availability so missing PNGs instantly show emojis without flickering.
const imageAvailabilityCache = new Map();

/**
 * Builds an object visual containing an <img> from images/ with automatic emoji fallback.
 */
function createObjectVisual(item, extraClass = '') {
  const wrap = document.createElement('span');
  wrap.className = `obj-visual ${extraClass}`.trim();

  const img = document.createElement('img');
  img.className = 'obj-img';
  img.alt = item.name;
  img.draggable = false;

  const emoji = document.createElement('span');
  emoji.className = 'obj-emoji';
  emoji.textContent = item.emoji;
  emoji.setAttribute('aria-hidden', 'true');

  const showEmoji = () => {
    img.style.display = 'none';
    emoji.style.display = 'flex';
  };

  const showImage = () => {
    img.style.display = 'block';
    emoji.style.display = 'none';
  };

  const cached = imageAvailabilityCache.get(item.image);
  if (cached === false) {
    showEmoji();
  } else if (cached === true) {
    showImage();
    img.src = item.image;
  } else {
    // Show emoji immediately while checking if a custom PNG exists in images/
    showEmoji();
    img.addEventListener('load', () => {
      imageAvailabilityCache.set(item.image, true);
      showImage();
    });
    img.addEventListener('error', () => {
      imageAvailabilityCache.set(item.image, false);
      showEmoji();
    });
    img.src = item.image;
  }

  wrap.appendChild(img);
  wrap.appendChild(emoji);
  return wrap;
}
