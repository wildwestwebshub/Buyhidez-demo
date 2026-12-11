/* Dream Big Hidez: shared shop data.
   In this mockup, everything is saved in the browser (localStorage) so the shop and the admin
   page can talk to each other. On the live site the same data lives in a Cloudflare database.
   Product names, prices, sizes, colors and wording were copied from buyhidez.com on 4 Dec 2026.
   Photos are still loaded from the old store for the mockup; they move into images/ before go-live. */
(function () {
  const IMG = "/media/ecwid/images/29208167/";
  const SITE = "/media/ecwid/startersite/images/29208167/";
  const p = (...f) => f.map(x => IMG + x);

  /* Shared option lists, exactly as worded on the old store */
  const SOCK_SIZES = [["X Small (13h-14h)"], ["Small (14h-15h)"], ["Medium (15h-16h)"], ["Large (16h-17h)"], ["X Large (17h-18h)"], ["Pony (12-13h)", -10]];
  const SUIT_HEIGHTS = ["13h", "13.2h", "14h", "14.2", "15h", "15.2", "16h", "16.2h", "17h", "17.2h"].map(s => [s]);
  const FRONT_HIND = { label: "Front Or Hind", values: ["Front Socks", "Hind Socks"] };
  const MASK_SIZES_ALLOW = [["XS 13h-14h (allow 2 weeks)"], ["S 14h-15h"], ["M 15h-16h"], ["L 16h-17h"], ["XL 17h-18h"]];
  const COMBO_SIZES = [["xs 13-14h"], ["s 14-15h"], ["m 15-16h"], ["l 16-17h"]];
  const DESIGN_SIZES = [["Xs"], ["Sm"], ["Med"], ["Large"], ["XL"]];

  const CATEGORIES = [
    { id: "masks", name: "Hidez Masks", short: "Masks" },
    { id: "socks", name: "Hidez Compression Socks", short: "Socks" },
    { id: "ice", name: "Hidez Ice Compression Socks", short: "Ice socks" },
    { id: "suits", name: "Hidez Compression Suits", short: "Suits" },
    { id: "neck", name: "Hidez Compression Neck", short: "Neck combos" },
    { id: "clearance", name: "Clearance Specials", short: "Clearance" },
    { id: "barn", name: "Stall Mats & More", short: "Stall mats & more" }
  ];

  const PRODUCTS = [
    /* Masks */
    { id: "p307208217", cat: "masks", name: "Hidez Compression Mask/Hood", price: 119, lbs: 1, ribbon: "Choose Your Color", featured: true, chart: "mask",
      photos: p("3883785449.png", "5038258193.jpg", "3883790821.png", "2065597357.jpg"),
      sizeLabel: "Mask Size", sizes: [["XS 13h-14h (allow 2 weeks)"], ["S 14h-15h"], ["M 15h-16h"], ["L 16h-17h"], ["XL 17h-18h"], ["MIniature (list height in comments)"], ["Pony (list height in comments)"]],
      colorLabel: "Mask Color", colors: ["No Color Preference- Just SHIP ASAP", "Black", "Royal Blue", "Purple (takes a little longer)", "Lavender (takes a little longer)", "Magenta (Barbie pink)", "Carbon Grey", "Red", "Turquoise", "Fuchsia (deep pink)", "White", "Maroon (takes a little longer!)", "Orange", "Navy Blue (takes a little longer)", "Green (takes a little longer)", "Yellow", "Neon Yellow (special order)"],
      blurb: "The mask is the face piece that attaches to the neck. This item does not have the neoprene ears or zipper. This is our original mask, over 10,000 sold!" },
    { id: "p268000221", cat: "masks", name: "Hidez Compression Mask/Hood With Ears", price: 165, lbs: 1, ribbon: "SELECT COLOR", featured: true, chart: "mask",
      photos: p("2065993156.jpg", "2065993158.jpg", "1832433696.jpg", "1832139960.jpg"),
      sizeLabel: "Mask Size", sizes: MASK_SIZES_ALLOW,
      colorLabel: "Mask Color", colors: ["No color preference- just ship ASAP", "Black", "Red (special order allow 2 weeks)", "Blue (royal) - special order allow 2 weeks", "Turquoise - special order allow 2 weeks", "Pink - special order allow 2 weeks", "Lavender - special order allow 2 weeks", "Carbon Grey - special order allow 2 weeks", "Purple - special order allow 2 weeks", "Orange - special order allow 2 weeks", "Maroon - special order allow 2 weeks", "Kelly Green - special order allow 2 weeks", "Navy Blue - special order allow 2 weeks", "Fluro Pink"],
      blurb: "Hidez Compression Mask with Noise and Wind Buffering Neoprene Ears. This mask is quickly becoming a favorite with mounted shooters, racetracks, and other events where noise can create anxiety for the horse. We have also received favorable feedback for horses that have issues with wind in their ears." },
    { id: "p359633144", cat: "masks", name: "Hidez Compression Mask With Zipper", price: 155, lbs: 1, ribbon: "NOW AVAILABLE with ZIPPER!", sub: "No ears", featured: true, chart: "mask",
      photos: p("1832671266.jpg", "1832671268.jpg", "2301979109.jpg", "2301979114.jpg"),
      sizeLabel: "Mask with Zipper Size (special order item- allow 2 weeks)", sizes: [["XS 13h-14h"], ["S 14h-15h"], ["M 15h-16h"], ["L 16h-17h"], ["XL 17h-18h"]],
      colorLabel: "Mask with Zipper Color", colors: ["NO PREFERENCE- ship ASAP", "Black", "Red - special order", "Royal Blue- special order", "Turquoise- special order", "Carbon Grey - special order", "Purple- special order", "Pink- special order", "White - special order", "Orange - special order", "Maroon- special order", "Navy Blue- special order", "Kelly green - special order"],
      blurb: "In stock- in AU. Please allow up to 2 weeks- imported item. Color options available- typically only Black is in stock, all others will be ordered from AU as we receive requests for them." },
    { id: "p359646785", cat: "masks", name: "Hidez Compression Mask With Zipper and Ears", price: 185, lbs: 1, ribbon: "SELECT COLOR", sub: "With zipper for easy on, easy off", featured: true, chart: "mask",
      photos: p("2301979135.jpg", "2301979137.jpg", "2301986633.jpg", "2674873020.jpg"),
      sizeLabel: "Mask with Ears & Zipper Size (allow 2 weeks)", sizes: [["XS 13h-14h (allow 2 weeks)"], ["S 14h-15h"], ["M 15h-16h"], ["L 16h-17h"], ["XL 17h-18h (allow 2 weeks)"]],
      colorLabel: "Color", colors: ["No Color Preference- Just SHIP ASAP", "Black", "Red (special order)", "Royal Blue (special order)", "Turquoise (special order)", "Carbon Grey (special order)", "Pink (special order)", "White (special order)", "Purple (special order)", "Navy Blue (special order)", "Maroon (special order)", "Orange (special order)", "Kelly Green (special order)"],
      blurb: "The ears are made of a 3mm neoprene fabric to block sound for noise-sensitive horses at events, etc." },
    { id: "p543159838", cat: "masks", name: "Hidez Compression mask- Printed pattern of your choice (no logos, pattern only)", price: 164, ribbon: "Design your own", chart: "mask",
      photos: p("3535384702.jpg", "3535384704.jpg", "3535379490.jpg", "3535387053.jpg"),
      sizeLabel: "Mask size", sizes: DESIGN_SIZES,
      fields: [{ label: "Print name (if undecided put “contact me) allow up to 4 weeks if cistom print", req: true, long: true }],
      blurb: "Let's create your mask! Pick a print and we'll order it in your size." },
    { id: "p690684451", cat: "masks", name: "Hidez Compression mask- Printed pattern with ears (no logos, pattern only)", price: 219, lbs: 1, ribbon: "Design your own", chart: "mask",
      photos: p("4504591206.jpg", "4504591208.jpg", "4504583712.jpg", "4504575996.jpg"),
      sizeLabel: "Mask size", sizes: DESIGN_SIZES,
      fields: [{ label: "Print name (if undecided put “contact me)", req: true, long: true }],
      blurb: "Printed mask with the neoprene ears, in the print of your choice." },
    { id: "p651743325", cat: "masks", name: "Hidez Compression mask- Custom Design, logos, text and print", price: 215, ribbon: "Design your own", chart: "mask",
      photos: p("3535381673.jpg", "4289704528.png", "4289704658.jpg", "5123331061.jpg"),
      sizeLabel: "Mask size", sizes: DESIGN_SIZES,
      fields: [{ label: "Print name (if undecided put “contact me)", req: true, long: true }],
      blurb: "Let's create your mask! We can use your choice of print or solid background and add logos, text, designs... make it 100% unique to your horse or riding discipline." },
    { id: "p790672787", cat: "masks", name: "Hidez Special Print Mask - We are Charlie", price: 119, lbs: 1, ribbon: "Limited Production Print", chart: "mask",
      photos: p("5285507653.jpg", "5285507655.jpg", "5285504660.jpg", "5285507645.jpg"),
      sizeLabel: "Size", sizes: [["Xs 13-14h"], ["Small 14-15h"], ["Medium - 15-16h"], ["Large 16-17h"]],
      blurb: "Limited production print." },
    { id: "p555414193", cat: "masks", name: "Hidez Printed Mask - small - in-stock “kaleidoscope in purple”", price: 110, lbs: 1, ribbon: "ON SALE", oneOff: true,
      photos: p("3607099625.jpg", "3607099627.jpg", "5347227525.jpg"),
      blurb: "We have taken photos of our in stock masks that are available for immediate shipping in the USA. Please note size is listed for each item." },
    { id: "p555342702", cat: "masks", name: "Hidez Printed Mask - small - in-stock “paisley” print", price: 110, ribbon: "ON SALE", oneOff: true,
      photos: p("3606529635.jpg", "3606529637.jpg"),
      blurb: "We have taken photos of our in stock masks that are available for immediate shipping in the USA. Please note size is listed for each item." },
    { id: "p653865506", cat: "masks", name: "Hidez Printed Mask - small - in-stock “pink aztec” print", price: 110, ribbon: "ON SALE", oneOff: true,
      photos: p("3606527683.jpg", "3606527685.jpg"),
      blurb: "We have taken photos of our in stock masks that are available for immediate shipping in the USA. Please note size is listed for each item." },

    /* Compression socks */
    { id: "p268020330", cat: "socks", name: "Hidez Compression Socks- Seamless", price: 279, lbs: 2, ribbon: "NEW STYLE!", featured: true, chart: "sock",
      photos: p("1832433644.jpg", "1832433645.jpg", "1832265798.jpg", "2065365966.jpg"),
      sizeLabel: "Size", sizes: SOCK_SIZES,
      colorLabel: "Color", colors: ["No Color Preference- Just SHIP ASAP", "Black", "Red", "Blue (royal)", "Magenta", "Carbon Grey", "Turquoise", "Purple", "Maroon", "Orange", "Navy Blue", "Kelly Green"],
      extra: FRONT_HIND,
      blurb: "These socks are made from the same great breathable material that our Hidez compression suits are made from and come in pairs of either Fronts or Hinds and in all sizes." },
    { id: "p698801491", cat: "socks", name: "Hidez Compression Socks", price: 249, lbs: 2, ribbon: "ONE OF A KIND", chart: "sock",
      photos: [...p("1832265802.jpg"), "images/black-socks.jpg", ...p("1832265804.jpg", "2065365961.jpg")],
      sizeLabel: "Size", sizes: [["Xs"], ["Small"], ["Mediu"], ["Large"], ["XL"]],
      colorLabel: "Color", colors: ["No Color Preference- Just SHIP ASAP", "Black", "Red", "Blue", "Purple", "Maroon", "Orange", "Lavender", "Turquoise", "Carbon grey", "Navy Blue", "Kelly green", "Pink"],
      extra: { label: "Front or Hind", values: ["Front", "Hind"] },
      blurb: "The Compression Socks are easily put on with a Hi-Performance zipper and an adjustable Velcro fastened strap at the top. They start above the knee or hock and finish below the pastern joint." },
    { id: "p527256051", cat: "socks", name: "Hidez Socks Expandable Inserts Set for Compression Socks for CPL and Cellulitis Therapy", price: 225, featured: true,
      photos: p("3438983961.jpg", "3438983963.jpg"),
      sizeLabel: "Size of sock being used", sizes: [["Xs"], ["Small"], ["Medium"], ["Large"], ["Xlarge"], ["2x large"]],
      extra: { label: "Which leg needs the inserts?", values: ["Front left", "Front right", "Hind left", "Hind right"] },
      blurb: "Inserts Only (socks must be ordered as well)." },

    /* Ice socks */
    { id: "p268021193", cat: "ice", name: "Hidez Ice Compression Socks-3 pocket", price: 299, lbs: 2, featured: true, chart: "sock",
      photos: p("1832237673.jpg", "1832237674.jpg", "1832581282.jpg", "2065405857.jpg"),
      sizeLabel: "Size", sizes: SOCK_SIZES,
      colorLabel: "Color", colors: ["No Color Preference- just SHIP ASAP", "Red", "Blue (royal)", "Magenta", "Carbon Grey", "Turquoise", "Purple", "Black", "Maroon", "Kelly Green", "Orange", "Navy Blue"],
      extra: FRONT_HIND,
      blurb: "Hidez Ice Socks are compression socks with an extra layer that forms a pocket for filling with ice. You can use crushed ice, ice cubes, even snow in the winter! Ice Socks now make icing your horses legs easier and more convenient than ever." },
    { id: "p373385470", cat: "ice", name: "Hidez Ice Compression Socks-3 pocket FULL SET plus backpack", price: 599, lbs: 4, featured: true, chart: "sock",
      photos: p("2065993128.jpg", "2065597339.jpg", "2065993133.jpg", "1832237673.jpg"),
      sizeLabel: "Size", sizes: [["X Small (13h-14h)"], ["Small (14h-15h)"], ["Medium (15h-16h)"], ["Large (16h-17h)"], ["X Large (17h-18h)"], ["Pony (12-13h)", -20]],
      colorLabel: "Color", colors: ["No Color Preference- Just SHIP ASAP", "Red", "Blue (royal)", "Magenta", "Carbon Grey", "Turquoise", "Purple", "Black", "Maroon", "Kelly Green", "Navy Blue", "Orange"],
      fields: [{ label: "Did Someone Refer You? Please give us their name or code:" }],
      blurb: "The full set of 3 pocket ice compression socks, fronts and hinds, plus the backpack." },
    { id: "p268018386", cat: "ice", name: "Hidez Ice Compression Socks- Original Style", price: 229, lbs: 2, chart: "sock",
      photos: ["images/purple-socks-trailer.jpg", "images/purple-socks-hay.jpg", ...p("1832441427.jpg", "1832156869.jpg", "1832646224.jpg", "1832441426.jpg")],
      sizeLabel: "Size", sizes: SOCK_SIZES,
      colorLabel: "Color", colors: ["No Color Preference- just SHIP ASAP", "Red", "Blue (royal)", "Black", "Magenta", "Carbon Grey", "Turquoise", "Purple", "Navy Blue", "Kelly Green", "Maroon", "Orange", "Fuchsia"],
      extra: FRONT_HIND,
      fields: [{ label: "Referral Code?:" }],
      blurb: "Simple to put on by a large heavy duty zipper, just fill the pockets with ice and enjoy knowing your getting the benefit of icing the leg with the added benefit of Hidez compression!" },

    /* Suits */
    { id: "p267985167", cat: "suits", name: "Hidez Travel & Recovery Compression Suit", price: 799, lbs: 5, featured: true, chart: "suit", suitFit: true,
      photos: p("1831829934.jpg", "1831870958.jpg", "2675002722.jpg", "2674999610.jpg"),
      fields: [{ label: "Equine breed", req: true }],
      sizeLabel: "Height at Withers", sizes: SUIT_HEIGHTS,
      colorLabel: "Color Choice", colors: ["No Color Preference- Just SHIP ASAP", "Blue (royal)", "Lavender", "Magenta", "Red", "Turquoise", "Carbon Grey", "Purple", "Black", "Maroon", "Orange", "Navy Blue", "Kelly Green"],
      blurb: "Hidez Equine Travel & Recovery Compression Suit (shown with Neck and Hood, available for purchase separately.) Available in sizes from Minis - Draft/Heavy Horses." },
    { id: "p268021150", cat: "suits", name: "Hidez Active Compression Suit", price: 799, lbs: 5, featured: true, chart: "suit", suitFit: true,
      photos: p("1831899747.jpg", "1831899749.jpg", "1831829951.jpg", "2674999555.jpg"),
      fields: [{ label: "Equine Breed", req: true }],
      sizeLabel: "Height at Withers", sizes: SUIT_HEIGHTS,
      colorLabel: "Color Choice", colors: ["No Color Preference- Just SHIP ASAP", "Blue (royal)", "Lavender", "Magenta", "Red (Backirder-4 week delay)", "Turquoise", "Carbon Grey", "Purple", ["Printed Suit- we will contact you for print", 351], "Black"],
      blurb: "Use pre-performance, post-performance, while hauling or standing tied waiting to perform." },
    { id: "p268020143", cat: "suits", name: "Hidez Travel & Recovery Compression Suit - Printed", price: 965, chart: "suit", suitFit: true,
      photos: p("2675005905.jpg", "2675005907.jpg", "1831829916.jpg", "1832156312.jpg"),
      fields: [{ label: "Equine Breed", req: true }, { label: "Print Pattern Name (we will contact you to discuss)", req: true, long: true }, { label: "Referral Code?" }],
      sizeLabel: "Height at Withers", sizes: SUIT_HEIGHTS,
      blurb: "The Travel & Recovery suit in the print of your choice." },
    { id: "p267978206", cat: "suits", name: "Hidez Compression Suit - Custom with Logos", price: 1149, ribbon: "Create Your Own", chart: "suit", suitFit: true,
      photos: p("1832139946.jpg", "1832139948.jpg", "1832265820.jpg", "1832362586.jpg"),
      fields: [{ label: "Equine Breed", req: true }, { label: "Print Pattern Name (we will contact you to discuss)", long: true }, { label: "Referral Code?" }],
      extra: { label: "Suit Type", values: ["Active Suit", "Travel & Recovery Suit"] },
      sizeLabel: "Height at Withers", sizes: [["13h"], ["13.2h"], ["14h"], ["14.2"], ["15h"], ["15.2"], ["16h"], ["16.2h"], ["17h"], ["17.2h"]],
      blurb: "Your suit, your logos, your print." },
    { id: "p359460053", cat: "suits", name: "Custom Design Hidez Compression suits", price: 1149, lbs: 5, ribbon: "Design Your Own", chart: "suit", suitFit: true,
      photos: p("2300080813.jpg", "2300080814.jpg", "2300080840.jpg", "4633784537.png"),
      sizeLabel: "Horse Height", sizes: ["13.2h", "14h", "14.2h", "15h", "15.2h", "16h", "16.2h", "17h", "17.2h", "18h"].map(s => [s]),
      extra: { label: "Suit Type", values: ["Travel and Recovery (full legs)", "Active Suit (half legs)"] },
      fields: [{ label: "Horse Breed", req: true }],
      blurb: "Let's create your suit! Pick your design and we'll work through the details with you." },
    { id: "p359460314", cat: "suits", name: "Custom Design Fee - Let's Create Your Suit! Hidez Compression Suit", price: 50, lbs: 5, ribbon: "Design Your Own",
      photos: p("2300080813.jpg", "2300080814.jpg", "2300080840.jpg"),
      sizeLabel: "Horse Height", sizes: ["13.2h", "14h", "14.2h", "15h", "15.2h", "16h", "16.2h", "17h", "17.2h", "18h"].map(s => [s]),
      extra: { label: "Suit Type", values: ["Travel and Recovery (full legs)", "Active Suit (half legs)"] },
      fields: [{ label: "Hearth Girth Measurement", req: true }, { label: "Horse Breed", req: true }],
      blurb: "The design fee to start your custom suit." },

    /* Neck combos */
    { id: "p292772124", cat: "neck", name: "Hidez Compression Neck and Hood Combo", price: 275, lbs: 1, chart: "mask",
      photos: p("1974947917.jpg", "1974947919.jpg", "1974922911.jpg", "2675032874.jpg"),
      sizeLabel: "Size", sizes: COMBO_SIZES,
      colorLabel: "Color", colors: ["No Color Preference- Just SHIP ASAP", "Carbon Grey", "Red", "Blue", "Magenta", "Lavender", "Turquoise", "Purple", "Black", "Navy Blue", "Kelly Green", "Orange", "Maroon"],
      blurb: "These Neck pieces can be attached to both the Travel & Recovery suit or the Active Suit. Our Neck pieces come in a combo set, and include the mask which helps keep the neck in place." },
    { id: "p689090734", cat: "neck", name: "Hidez Compression Neck and Hood with Ears and Zipper Combo", price: 349, lbs: 1, chart: "mask",
      photos: p("2675032874.jpg", "2675042624.jpg", "2675042634.jpg", "1974947917.jpg"),
      sizeLabel: "Size", sizes: [["xs 13-14h"], ["s 14-15h"], ["m 15-16h"], ["l 16-17h"]],
      colorLabel: "Color", colors: ["No Color Preference- Just SHIP ASAP", "Carbon Grey", "Red", "Blue", "Magenta", "Lavender", "Turquoise", "Purple", "Black", "Navy Blue", "Kelly Green", "Orange", "Maroon"],
      blurb: "It's great for horses that get stiff in the neck. It fastens with a zipper along the bottom of the neck." },

    /* Clearance */
    { id: "p751672590", cat: "clearance", name: "Hidez Suit -Display SAVES YOU MONEY - black - 14.2h", price: 599, ribbon: "Save 25% off of Retail!", oneOff: true,
      photos: p("4868128388.jpg", "4868128390.jpg", "4868128394.jpg", "4868125372.jpg"),
      blurb: "Display suit, used as demo at event. Does this affect the compression? NOPE! Does this affect the usability of the products? NOPE!" },
    { id: "p794439002", cat: "clearance", name: "Hidez Suit -Display SAVES YOU MONEY - BLUE - 17h", price: 599, ribbon: "Save 25% off of Retail!", oneOff: true,
      photos: p("5347499999.jpg", "5347509751.jpg", "5347505110.jpg", "5347509757.jpg"),
      blurb: "This is for a Blue travel and recovery Suit, 17h. Display suit, used as demo at event. Possibly never been on a horse, just out of box." },
    { id: "p736259974", cat: "clearance", name: "Hidez Suit -Display Tie-Dye Print Active with matching mask and neck 15h", price: 699, ribbon: "ON SALE", oneOff: true,
      photos: p("products/736259974/4868065757.jpg", "products/736259974/4868065758.jpg"),
      blurb: "Display suit with matching mask and neck, size 15h." },
    { id: "p794447080", cat: "clearance", name: "Hidez Ice Compression Socks- Original Style SMALL RED FRONTS", price: 229, ribbon: "SAVE OVER RETAIL!", oneOff: true,
      photos: p("1832441426.jpg", "1832441427.jpg", "1832156869.jpg"),
      blurb: "DENTED BOX SALE- this item only! New ice compression socks- and you save $$$ Small Red Front pair" },
    { id: "p794447078", cat: "clearance", name: "Hidez Ice Compression Socks- Original Style MED BLACK HIND", price: 229, lbs: 2, ribbon: "SAVE OVER RETAIL!", oneOff: true,
      photos: p("1832441426.jpg", "1832441427.jpg", "1832156869.jpg"),
      blurb: "DENTED BOX SALE- this item only! New ice compression socks- and you save $$$ Medium Black Hind pair" },
    { id: "p656990056", cat: "clearance", name: "Fly Boots - size Medium - Set/4", price: 32, ribbon: "New Product!",
      photos: p("products/656990056/5738353673.jpg", "products/656990056/5738353671.jpg", "4875123726.jpg", "4875129037.jpg"),
      colorLabel: "Color", colors: ["No Color Preference- Just SHIP ASAP", "Assorted Colors", "Silver", "Cheetah Print", "Pink Cheetah"],
      blurb: "Set of 4 Fly boots. Mesh with “stand up” supports, fleece cuffs at angles and velcro closures. Size Medium (Standard horse size). Available in silver, cheetah and pink cheetah" },

    { id: "p880109348", cat: "clearance", name: "Special Purchase Cheetah", price: 0, featured: true, suitFit: true,
      photos: ["products/880109348/6461662075.jpg", "products/880109348/6461662077.jpg", "products/880109348/6461669031.jpg", "products/880109348/6461662091.jpg", "products/880109348/6461662097.jpg", "products/880109348/6461662103.jpg"].map(f => IMG + f),
      sizeLabel: "Item", sizes: [["Mask", 115], ["Mask with Ears", 155], ["Mask with zipper", 135], ["Mask ears and zipper", 169], ["Mask and neck Combo", 235], ["Compression socks", 219], ["Ice compression socks", 255], ["Seamless compression socks", 240], ["Seamless ice compression socks", 279], ["Suit - Active", 745], ["Suits - Travel & Recovery", 745]],
      extra: { label: "Size", values: ["Mask xs", "Mask Small", "Mask Medium", "Mask Large", "Mask Xlarge", "Suit 14h", "Suit 14.2h", "Suit 15h", "Suit 15.2h", "Suit 16h", "Suit 16.2h", "Socks front small", "Socks hind small", "Socks front medium", "Socks hind medium", "Socks front large", "Socks hind large", "Socks front XL", "Socks hind XL"] },
      blurb: "The whole Hidez lineup in cheetah print at special purchase prices. Hood: $165 $115. Hood with Zipper: $195 $135. Hood with Ears: $225 $155. Hood with Ears & Zipper: $249 $169. Compression Socks: $315 $219. Ice Compression Socks: $369 $255. Seamless Compression Socks: $349 $240. Seamless Ice Compression Socks: $399 $279. Travel & Recovery Suit: $1,069 $745. Active Suit: $1,069 $745. Neck & Hood Compression Combo: $339 $235. When you shop buyhidez.com, you're buying from an authorized Hidez dealer and a small business, not a big corporation. Every piece is handmade in Australia." },


    /* Barn */
    { id: "p776871239", cat: "barn", name: "5x10x1.25\" Printed Portable Stall Mat", price: 439, ribbon: "Now available fro Dream Big!!", freeShip: true, featured: true,
      photos: p("products/776871239/5123272381.webp", "products/776871239/5576731503.webp", "products/776871239/5033773714.webp", "products/776871239/5123272367.webp"),
      colorLabel: "Print", colors: ["No Color Preference- Just SHIP ASAP", "Black Leopard", "Diamond plate", "Checkered black and white", "Leather Tooled", "Retro"],
      blurb: "Ships Free to 48 States! 1.25in Thickness, Non porous Vinyl Surface. Easy Stow and Go design. Anti Slip Texture. Use in stalls, trailers, washbays, cross ties and more! Mats weigh 20 LBS. Mat strap included." },
    { id: "p790698524", cat: "barn", name: "Hidez Sticker for your Mugs, Coolers, Trailers and More!", price: 2.5, photos: p("5285565332.jpg", "5285565334.jpg"), blurb: "Display it with pride! Hidez- we got you covered!" },
    { id: "p273021188", cat: "barn", name: "Gift card", price: 100, gift: true, photos: ["/media/ecwid/default-store/giftcards/gift_card_003_800px.jpg"],
      sizeLabel: "Select amount", sizes: [["$50.00", -50], ["$100.00"], ["$200.00", 100]], blurb: "A Dream Big Hidez gift card." }
  ];

  const DEFAULTS = {
    content: {
      announcement: "Not sure which size fits your horse? Call or text Kate at 913-752-7600 before ordering.",
      heroTitle: "Let's Get Your Hidez On!",
      heroText: "Your Horse Feels Everything. Give Them the Recovery They Deserve. Yes, Equine athletes need compression too!",
      heroSmall: "Hidez Compression Wear - trusted by competitive riders, barrel racers, and horse owners across the USA since 2015. Hand-sewn in Australia.",
      quote: "Why Buy From BUYHIDEZ.com? Not Just a Retailer. A Resource.",
      aboutTitle: "Kate Maloney, Hidez USA Agent/Distributor",
      aboutText: "We are one of the longest-standing authorized Hidez agents in the United States, and we don't just stock these products, we use them on our own horses. That means when you call or text us, you're talking to someone who has fitted hundreds of horses, navigated tricky sizing, and seen these products work firsthand. Not sure what size your horse needs? We'll walk you through it. Have a specific condition or use case? We'll point you to the right product. Need something not in stock? We'll special order it from Australia and get it to you fast.",
      wholesale: "Looking to order wholesale? Call me! We’d love to see the product in your tack shop!",
      turnaround: "Please note! There are many colors and sizes offered. If we do not have your item in stock, it will be special ordered from AU and shipped Priority Mail as soon as it is received. (this takes 7-10 additional business days).",
      shippingText: "In most cases, your order will arrive within 5-7 working days. If the order is over $300, it will process and ship via USPS International from Australia (if it is Hidez) and should arrive in 7-10 working days (much dependent upon customs). We ship our products via USPS Mail.",
      email: "kate@buyhidez.com",
      phone: "913-752-7600",
      facebook: "https://www.facebook.com/dreambighidez",
      instagram: "https://www.instagram.com/dreambighidez/",
      address: "Dream Big Hidez\n38185 W 159th St\nEdgerton, KS 66021",
      returnsPolicy: "This return policy applies to the Hidez products only. The product, provided it is in NEW condition, unworn and in it’s original packaging need to be returned, transportation prepaid, within two weeks of the shipping date to original customer. There is a 15% restocking fee on all Hidez items as these are imported and oftentimes, specially ordered for your specific color or size (we typically only stock black in standard sizing). Shipping and handling costs are not refundable for any order. Because of customs and duties, it is not feasible to have them returned to AU. Should you decide that you do not want your item, you will need to return the item (in unused condition only) at your expense. You must have obtained an authorization approval before shipping to: Dream Big Hidez, 38185 W 159th St, Edgerton, KS 66021. Resona Health devices carry a 30-day money-back guarantee.",
      warranty: "IN THE CASE OF defects or warranty issues, please email photos of the issue to: kate@buyhidez.com. Any repairs that cannot be made in the US (anything that requires sewing or replacing of the zipper itself) will be packaged and sent to AU for authentic repair. Your items must be clean and free of animal hair to not delay or seize your items. Wash and line dry your Hidez products before sending. BE SURE TO INCLUDE YOUR NAME, PHONE NUMBER, and EMAIL address for return shipment and communication. Damages due to improper usage, improper alterations or handling, or by any other conditions beyond our control, to include damages by horses or their environment, are excluded from the one-year manufacturer’s warranty. Warranty covers the seams for defect and zippers and zipper heads for workmanship. Return shipping will be paid by the customer."
    },
    faq: [
      { q: "How do I pick the right size?", a: "Masks fit based on height of horse. When doing trade shows or private fittings, I have found that horses that are right on the height of both sizes, tend to need to size down. For example: Mare is 15 H tall (60″), I would suggest sizing down to a small mask. Still not sure? Call or text Kate at 913-752-7600 before ordering." },
      { q: "What if my color or size isn't in stock?", a: "We try very hard to keep a large variety in stock but with 16 colors, and various sizes, there is a chance that your color selection must be ordered from Hidez AU. These typically arrive within 10 business days and we will do our best to expedite and get your shipment to you quickly!" },
      { q: "How long does shipping take?", a: "SHIPPING" },
      { q: "When should my horse wear a mask?", a: "Hauling, Stalling, after chiropractic adjustment, when standing tied to trailer, during turnout for special cases. You can have your horse wear it’s mask for as little as 30 minutes or all day long. For use over 12 hours, we suggest removing the mask (pulling off like a sock), shake it out and pull back on." },
      { q: "How do I wash my Hidez?", a: "All Hidez suit are Machine Washable. Before washing, zip all zippers and close the velcro tabs. Gentle Machine Wash. Drip Dry out of direct sunlight. Do not bleach, tumble dry, store wet, iron or dry clean. If you have been using your suit for a while and find the suit is a little loose, it is time to wash the suit. This will tighten the material up again." },
      { q: "Can my horse wear a suit in the stall or pasture?", a: "The recommended use of Hidez Animal Compression suits is that the horse must be being lead or standing and secured in such a manner it cannot rub against any rough or uneven surface. Do not allow the horse to lie down. The rubbing and rolling can tear/rub and damage the suit." },
      { q: "Can I return an item?", a: "RETURNS" },
      { q: "What does the warranty cover?", a: "WARRANTY" },
      { q: "Do you sell wholesale?", a: "Yes. Looking to order wholesale? Call me! We’d love to see the product in your tack shop! Call or text Kate directly: 913-752-7600" }
    ],
    /* DEMO STORE: sample discount codes (not the real shop's codes). Riders are made-up names. */
    discounts: [
      { code: "FREESHIPDEMO", type: "ship", amount: 0, min: 0, ends: "", active: true, note: "Sample free shipping code" },
      { code: "WELCOME10", type: "percent", amount: 10, min: 0, ends: "", active: true, cats: ["masks", "socks", "ice", "suits", "neck"], note: "Sample: new customer postcard" },
      { code: "TEAMRIDER5", type: "percent", amount: 5, min: 0, ends: "", active: true, rider: "Sample Rider (Jordan Avery)", commission: 5, note: "Sample team rider code" },
      { code: "BARRELS5", type: "percent", amount: 5, min: 19.99, ends: "", active: true, cats: ["masks", "socks", "ice", "suits", "neck"], rider: "Sample Rider (Casey Morgan)", commission: 5, note: "Sample team rider code" },
      { code: "SOCKS10", type: "percent", amount: 10, min: 0, ends: "", active: true, cats: ["socks", "ice"], rider: "Sample Rider (Taylor Brooks)", commission: 5, note: "Socks and ice socks only" },
      { code: "EXPO25", type: "dollar", amount: 25, min: 150, ends: "", active: false, note: "Sample expo code, turned off" }
    ],
    categories: CATEGORIES,
    products: PRODUCTS,
    addons: [],
    shipping: { flat: 15, covers: 3, extra: 5, live: true, fromZip: "66021", markupPct: 0, markupAdd: 2, /* Kate Dec 10: add $2 to every shipping price, once per order */
      /* Weights in pounds. Products carry their own "lbs" from the Ecwid order export (Dec 2026);
         these per-category numbers are the fallback for products Ecwid had no weight for. */
      lbs: { masks: 1, socks: 2, ice: 2, suits: 5, neck: 1, clearance: 3, barn: 2 } },
    charts: {
      mask: { label: "Masks, hoods and neck combos", sizes: ["XS", "S", "M", "L", "XL"], rows: [["Horse height", ["13H-14H", "14H-15H", "15H-16H", "16H-17H", "17H-18H"]]] , note: "XS Horse (same as L pony). Horses right on the height of both sizes tend to need to size down." },
      sock: { label: "Compression and ice socks", sizes: ["Pony", "XS", "S", "M", "L", "XL"], rows: [["Horse height", ["12-13 Hands", "13-14 Hands", "14-15 Hands", "15-16 Hands", "16-17 Hands", "17-18 Hands"]]], note: "Socks come in pairs of either Fronts or Hinds. They start above the knee or hock and finish below the pastern joint." },
      suit: { label: "Suits", fit: true, image: "images/hidez-how-to-measure.jpg", sizes: ["14h", "14.2h", "15h", "15.2h", "16h", "16.2h", "17h", "17.2h"],
        rows: [["Height, inches", ["56-58", "58-60", "60-62", "62-64", "64-66", "66-68", "68-70", "70-72"]], ["Height, cm", ["142-146", "147-152", "153-157", "158-162", "163-167", "168-172", "173-177", "178-182"]],
          ["Standard fit girth", ["up to 69 in / 175 cm", "up to 71 in / 180 cm", "up to 73 in / 185 cm", "up to 75 in / 190 cm", "up to 77 in / 195 cm", "up to 79 in / 200 cm", "up to 81 in / 205 cm", "up to 83 in / 210 cm"]], ["Mid fit girth", ["69-73 in / 175-185 cm", "71-75 in / 180-190 cm", "73-77 in / 185-195 cm", "75-79 in / 190-200 cm", "77-81 in / 195-205 cm", "79-83 in / 200-210 cm", "81-85 in / 205-215 cm", "83-87 in / 210-220 cm"]], ["Max fit girth", ["73+ in / 185+ cm", "75+ in / 190+ cm", "77+ in / 195+ cm", "79+ in / 200+ cm", "81+ in / 205+ cm", "83+ in / 210+ cm", "85+ in / 215+ cm", "87+ in / 220+ cm"]]],
        note: "Height: measure from the ground to the tallest part of the withers, with the horse standing square. Heart girth: use a flexible tape all the way around the chest, in a vertical line just behind the front legs, over the withers. Suits are sold in half-hands with three fits: Standard, Mid and Max. Other heights, minis to drafts: call or text Kate. BE SURE OF YOUR HORSE'S MEASUREMENTS. Suits are cut in Australia." }
    },
    gallery: [
      { id: "g1", src: "images/black-suit-expo.jpg", title: "Black Travel & Recovery suit at an expo", product: "p267985167" },
      { id: "g2", src: "images/purple-suit-woods.jpg", title: "Purple suit on a gray horse", product: "p267985167" },
      { id: "g3", src: "images/turquoise-custom-suit.jpg", title: "Turquoise custom suit with name and logos", product: "p267978206" },
      { id: "g4", src: "images/pink-suit-printed-mask.jpg", title: "Pink suit with a printed mask", product: "p267985167" },
      { id: "g5", src: "images/turquoise-mask-ears.jpg", title: "Turquoise mask with ears", product: "p268000221" },
      { id: "g6", src: "images/custom-design-mask.jpg", title: "Custom design mask", product: "p651743325" },
      { id: "g7", src: "images/blue-suit-neck-hood.jpg", title: "Blue suit with neck and hood", product: "p292772124" },
      { id: "g8", src: "images/black-suit-barn.jpg", title: "Black suit in the barn", product: "p267985167" },
      { id: "g9", src: "images/purple-socks-trailer.jpg", title: "Purple ice compression socks", product: "p268018386" },
      { id: "g10", src: "images/harness-racing-hood.jpg", title: "Mask on a harness racer", product: "p307208217" },
      { id: "g11", src: "images/custom-print-suit.jpg", title: "Custom printed suit", product: "p267978206" },
      { id: "g12", src: "images/black-socks.jpg", title: "Black compression socks", product: "p698801491" },
      { id: "g13", src: "images/black-suit-appaloosa.jpg", title: "Black suit on an Appaloosa", product: "p267985167" },
      { id: "g14", src: "images/mask-in-stall.jpg", title: "Mask in the stall", product: "p307208217" },
      { id: "g15", src: "images/turquoise-suit-arena.jpg", title: "Turquoise suit and mask in the arena", product: "p267985167" },
      { id: "g16", src: "images/purple-socks-hay.jpg", title: "Purple ice socks at the trailer", product: "p268018386" },
      { id: "g17", src: "images/barrel-racer-zebra-suit.jpg", title: "Barrel racer in a printed suit", product: "p268020143" },
      { id: "g18", src: "images/barrel-racer-purple-mask.jpg", title: "Barrel racer in a purple mask", product: "p268000221" },
      { id: "g19", src: "images/racehorse-orange-mask.jpg", title: "Racehorse in an orange mask", product: "p268000221" },
      { id: "g20", src: "images/barrel-racer-flag-mask.jpg", title: "Barrel racer in a stars and stripes mask", product: "p543159838" }
    ],
    testimonials: [
      { text: "Absolutely 100000% recommend! Once i recoup money from all these vet bills I on buying more Hidez items through Kate! Shes so sweet and communicative! She was super fast to respond and has been super informative! The suit worked wonders for my gelding just over night!", name: "Rach Page", tag: "Injury Recovery" },
      { text: "Loaded up in 103 degrees with Hidez suit on my horse, fully wet down with hose, took off for a 3 hour drive to Phoenix. The last 2 hours of the drive was 112 degrees. When I unloaded, there was absolutely no sweat on my horse! Thank you Hidez!", name: "Leslie Maynard", tag: "Even in 112 heat, my horse stayed cool" },
      { text: "Product quality is top-notch. Shipping is fast. Customer service is AMAZING. I honestly can’t recommend them enough.", name: "Christine Desrochers", tag: "MASQUE AVEC OREILLE" },
      { text: "Hidez has changed my life in so many ways and made riding so much more comfortable for my horses and I. I bought my first Hidez in 2017 and have bought every horse I've owned since then one.", name: "Rylee Haman", tag: "Rodeo Competitor, CHSRA D9" }
    ],
    images: { IMG, SITE, logo: IMG + "1832581334.jpg" }
  };

  const DEMO_ORDERS = [
    { id: "DBH-1038", date: "2026-11-18", status: "Fulfilled", shipping: 15, tracking: "9400 1000 0000 0000 0038", demo: true, paid: "Card (online)",
      customer: { name: "Jolene Parker", phone: "(555) 555-0138", contact: "Text", email: "jolene@example.com", address: "412 County Rd 9\nStephenville, TX 76401" },
      items: [{ product: "Hidez Compression Mask/Hood", pid: "p307208217", size: "M 15h-16h", color: "Black", extra: "", details: [], notes: "", qty: 1, unit: 119 }] },
    { id: "DBH-1039", date: "2026-11-20", status: "Shipped", shipping: 15, discount: { code: "RIDER5", amount: 29.9, type: "percent", rider: "Sample rider (placeholder)", commission: 5 }, tracking: "9400 1000 0000 0000 0039", demo: true, paid: "Card (online)",
      customer: { name: "Rae Whitfield", phone: "(555) 555-0139", contact: "Call", email: "rae@example.com", address: "88 Mesquite Ln\nWeatherford, TX 76086" },
      items: [{ product: "Hidez Ice Compression Socks-3 pocket", pid: "p268021193", size: "Medium (15h-16h)", color: "Red", extra: "Front Socks", details: [], notes: "", qty: 1, unit: 299 },
              { product: "Hidez Ice Compression Socks-3 pocket", pid: "p268021193", size: "Medium (15h-16h)", color: "Red", extra: "Hind Socks", details: [], notes: "", qty: 1, unit: 299 }] },
    { id: "DBH-1040", date: "2026-11-23", status: "In progress", shipping: 15, tracking: "", demo: true, paid: "Card (online)",
      customer: { name: "Cassidy Moreno", phone: "(555) 555-0140", contact: "Text", email: "cassidy@example.com", address: "1501 W Main St\nGranbury, TX 76048" },
      items: [{ product: "Hidez Travel & Recovery Compression Suit", pid: "p267985167", size: "15.2", color: "Turquoise", extra: "", details: ["Equine breed: Quarter Horse", "Heart Girth Measurement: 74 in"], notes: "Need it before the Jan 10 rodeo if possible.", qty: 1, unit: 799 }] },
    { id: "DBH-1041", date: "2026-11-26", status: "New", shipping: 15, tracking: "", demo: true, paid: "Card (online)",
      customer: { name: "Brenna Hollis", phone: "(555) 555-0141", contact: "Call or text", email: "brenna@example.com", address: "7 Bluebonnet Ct\nAbilene, TX 79606" },
      items: [{ product: "Hidez Compression Mask With Zipper and Ears", pid: "p359646785", size: "S 14h-15h", color: "Turquoise (special order)", extra: "", details: [], notes: "", qty: 1, unit: 185 }] }
  ];

  const K_SETTINGS = "bh-settings-v1", K_ORDERS = "bh-orders-v1", K_MSGS = "bh-messages-v1";
  const DEMO_MSGS = [
    { id: "m1", type: "Question", date: "2026-11-25", name: "Kaylee Dunn", email: "kaylee@example.com", phone: "(555) 555-0150", text: "My mare is right at 15 hands. Small or medium mask?", status: "New", demo: true },
    { id: "m2", type: "Question", date: "2026-11-24", name: "Tack & Feed Co.", email: "orders@example.com", phone: "(555) 555-0151", text: "Do you offer wholesale pricing for tack shops?", status: "New", demo: true },
    { id: "m3", type: "Sign-up", date: "2026-11-21", name: "", email: "marisa@example.com", phone: "", text: "Email list sign-up", status: "New", demo: true }
  ];
  const read = (k) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const clone = (o) => JSON.parse(JSON.stringify(o));

  /* Color swatches, matched on the first word of the option */
  const SW = { black: "#111", red: "#C8102E", blue: "#1F4FB5", royal: "#1F4FB5", navy: "#1B2A4A", purple: "#6A2C91", lavender: "#B79CD9", magenta: "#D6249F", pink: "#F27BB5", fluro: "#FF4FA3", fuchsia: "#C2185B", carbon: "#555B61", grey: "#8A9096", turquoise: "#18B5B0", white: "#FFFFFF", maroon: "#6B1E2B", orange: "#F26B1D", green: "#2E8B3E", kelly: "#2E8B3E", yellow: "#F5D020", neon: "#E5F51B", silver: "#C0C4C8", cheetah: "#C99A4B", assorted: "conic-gradient(#C8102E,#1F4FB5,#18B5B0,#F26B1D,#C8102E)" };

  /* Live site: the server sends window.BH_LIVE (shop data) and, for a signed-in admin, window.BH_ADMIN
     (orders and messages). Without them (local preview) everything stays in this browser. */
  const LIVE = () => typeof window.BH_LIVE === "object" && window.BH_LIVE !== null;
  const ADMIN = () => typeof window.BH_ADMIN === "object" && window.BH_ADMIN !== null;
  const snap = {};
  const post = (url, body, method) => fetch(url, { method: method || "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), credentials: "same-origin" })
    .then(r => r.json()).then(j => { if (j.error) throw new Error(j.error); return j; });
  const fail = e => window.dispatchEvent(new CustomEvent("bh-save-error", { detail: e && e.message }));
  function syncList(name, url, list) {
    const old = snap[name] || {}, now = {}, up = [];
    list.forEach(x => { const s = JSON.stringify(x); now[x.id] = s; if (old[x.id] !== s) up.push(x); });
    const del = Object.keys(old).filter(id => !(id in now));
    snap[name] = now;
    for (let i = 0; i < Math.max(up.length, del.length); i += 200) post(url, { upsert: up.slice(i, i + 200), del: del.slice(i, i + 200) }).catch(fail);
    return true;
  }
  const index = list => Object.fromEntries(list.map(x => [x.id, JSON.stringify(x)]));

  window.BH = {
    DEFAULTS,
    get live() { return LIVE(); },
    get liveAdmin() { return ADMIN(); },
    post,
    load() {
      if (LIVE()) { const s = window.BH_LIVE.settings; return s ? { ...clone(DEFAULTS), ...s, shipping: { ...DEFAULTS.shipping, ...(s.shipping || {}) }, content: { ...DEFAULTS.content, ...(s.content || {}) } } : clone(DEFAULTS); }
      const s = read(K_SETTINGS);
      if (!s) return clone(DEFAULTS);
      return { ...clone(DEFAULTS), ...s, shipping: { ...DEFAULTS.shipping, ...(s.shipping || {}) }, content: { ...DEFAULTS.content, ...(s.content || {}) } };
    },
    save(settings) { if (ADMIN()) { window.BH_LIVE = { ...(window.BH_LIVE || {}), settings }; post("/api/admin/settings", settings, "PUT").then(() => window.dispatchEvent(new Event("bh-saved"))).catch(fail); return true; } return write(K_SETTINGS, settings); },
    orders() { if (ADMIN()) { const o = window.BH_ADMIN.orders; snap.o = snap.o || index(o); return o; } const o = read(K_ORDERS); return o || clone(DEMO_ORDERS); },
    saveOrders(o) { if (ADMIN()) { window.BH_ADMIN.orders = o; return syncList("o", "/api/admin/orders", o); } return write(K_ORDERS, o); },
    messages() { if (ADMIN()) { const m = window.BH_ADMIN.messages; snap.m = snap.m || index(m); return m; } const m = read(K_MSGS); return m || clone(DEMO_MSGS); },
    saveMessages(m) { if (ADMIN()) { window.BH_ADMIN.messages = m; return syncList("m", "/api/admin/messages", m); } return write(K_MSGS, m); },
    addMessage(m) { if (LIVE()) { post("/api/message", m).catch(() => {}); return true; } const all = this.messages(); all.unshift({ id: "m" + Date.now(), date: this.today(), status: "New", ...m }); return this.saveMessages(all); },
    /* Stock counts per size and color (Kate, Dec 11). Kept apart from settings: { pid: { "size|color": n } }.
       A blank count means "not tracked" and the item behaves as before. At 0 it stays buyable as a special order. */
    stockKey(size, color) { return String(size || "") + "|" + String(color || ""); },
    stock() { if (LIVE()) return window.BH_LIVE.stock || {}; return read("bh-stock-v1") || {}; },
    stockOf(pid, size, color) { const v = ((this.stock()[pid]) || {})[this.stockKey(size, color)]; return typeof v === "number" ? v : null; },
    stockNote(n, qty) { if (n === null) return ""; if (n <= 0) return "Sold out: special order, allow 2 weeks"; if (qty > n) return `Only ${n} in stock: ${qty - n} special order, allow 2 weeks`; return ""; },
    saveStock(set) {
      if (ADMIN()) return post("/api/admin/stock", { set }).then(j => { window.BH_LIVE = { ...(window.BH_LIVE || {}), stock: j.stock }; return j.stock; });
      const st = read("bh-stock-v1") || {};
      for (const [pid, k, v] of set) { st[pid] = st[pid] || {}; if (v === null) delete st[pid][k]; else st[pid][k] = v; if (!Object.keys(st[pid]).length) delete st[pid]; }
      write("bh-stock-v1", st); return Promise.resolve(st);
    },
    today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; },
    itemsTotal(o) { return o.items.reduce((t, i) => t + i.unit * i.qty, 0); },
    /* team rider commission: % of product sales after the code's discount, not shipping */
    commissionOf(o, codes) {
      const c = o.discount; if (!c) return null;
      const cur = (codes || []).find(x => x.code === c.code) || {};
      const rider = c.rider || cur.rider; if (!rider) return null;
      const rate = Number(c.commission ?? cur.commission ?? 5), type = c.type || cur.type;
      const base = Math.max(0, this.itemsTotal(o) - (type === "ship" ? 0 : Number(c.amount || 0)));
      return { rider, code: c.code, rate, base, amount: Math.round(base * rate) / 100 };
    },
    orderTotal(o) { return this.itemsTotal(o) + Number(o.shipping || 0) - Number((o.discount && o.discount.amount) || 0); },
    /* items (optional): [{pid, unit, qty}] so codes limited to some categories or products only discount those */
    findDiscount(list, code, sub, ship, items, products) {
      const d = (list || []).find(x => x.active && String(x.code).replace(/[\s-]+/g, "").toUpperCase() === String(code || "").replace(/[\s-]+/g, "").toUpperCase());
      if (!d) return { error: "That code isn't valid." };
      if (d.ends && d.ends < this.today()) return { error: "That code has expired." };
      if (Number(d.min) && sub < Number(d.min)) return { error: `That code needs an order of ${this.money(d.min)} or more.` };
      if (items && ((d.cats && d.cats.length) || (d.pids && d.pids.length))) {
        const ok = i => { const p = (products || []).find(x => x.id === i.pid); return (d.pids || []).includes(i.pid) || (p && (d.cats || []).includes(p.cat)); };
        sub = items.filter(ok).reduce((a, i) => a + i.unit * i.qty, 0);
        if (!sub) return { error: "That code doesn't apply to the items in your cart." };
      }
      const rid = { type: d.type, rider: d.rider || "", commission: d.rider ? Number(d.commission ?? 5) : 0 };
      if (d.type === "ship") return { code: d.code, amount: Number(ship) || 0, label: "free shipping", ...rid };
      const amt = d.type === "percent" ? Math.round(sub * Number(d.amount)) / 100 : Math.min(sub, Number(d.amount));
      return { ...rid, code: d.code, amount: Math.round(amt * 100) / 100, label: d.type === "percent" ? `${d.amount}% off` : `${this.money(d.amount)} off` };
    },
    csv(rows) { return rows.map(r => r.map(c => { const s = String(c ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(",")).join("\n"); },
    /* items: [{qty, freeShip}] */
    /* Mockup stand-in for live carrier rates (Shippo on the live site). Prices are SAMPLE numbers from weight and distance. */
    liveRates(items, zip, sh, products, country) {
      const lbsOf = i => { const p = (products || []).find(x => x.id === i.pid); return (p && p.lbs) || (sh.lbs && p && sh.lbs[p.cat]) || 2; };
      const paid = items.filter(i => !i.freeShip);
      if(!paid.length) return [{ id: "free", service: "Free shipping", days: "Stall mats ship free to the 48 states", price: 0 }];
      const lb = Math.max(1, Math.ceil(paid.reduce((a, i) => a + i.qty * lbsOf(i), 0)));
      if(country && country !== "US") return [{ id: "intl", service: "USPS Priority Mail International", days: "", price: Math.round((country === "CA" ? 38 : 52) + lb * (country === "CA" ? 4.5 : 7.5)), lbs: lb }];
      const zone = Math.min(8, 1 + Math.abs(Number(String(zip)[0]) - Number(String(sh.fromZip || "7")[0])));
      const r = x => Math.round(x * 100) / 100;
      return [
        { id: "priority", service: "USPS Priority Mail", days: "", price: r(10.5 + lb * (1.3 + zone * 0.5)) }
      ].map(o => ({ ...o, lbs: lb }));
    },
    shipFor(items, sh) { const qty = items.filter(i => !i.freeShip).reduce((a, i) => a + i.qty, 0); return qty > 0 ? (Number(sh.flat) || 0) + Math.max(0, qty - (Number(sh.covers) || 0)) * (Number(sh.extra) || 0) : 0; },
    resetAll() { try { localStorage.removeItem(K_SETTINGS); localStorage.removeItem(K_ORDERS); localStorage.removeItem(K_MSGS); } catch (e) {} },
    money(n) { return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); },
    esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },
    swatch(name) { const w = String(name).toLowerCase().replace(/^new!\s*/, "").split(/[^a-z]+/).filter(Boolean); for (const x of w) if (SW[x]) return SW[x]; return null; },
    special(name) { return /special order|takes a little longer|allow 2 weeks|back ?order|backirder/i.test(name); },
    opt(o) { return Array.isArray(o) ? { name: o[0], adj: Number(o[1]) || 0 } : { name: o, adj: 0 }; },
    /* horseshoe mark used for bullets and section heads */
    shoe(size, cls) {
      return `<svg class="${cls || "shoe"}" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><path d="M22 92 L14 60 C8 32 26 8 50 8 C74 8 92 32 86 60 L78 92 L62 92 L68 58 C72 40 62 26 50 26 C38 26 28 40 32 58 L38 92 Z" fill="var(--red)"/><g fill="#fff"><circle cx="21" cy="52" r="3.6"/><circle cx="26" cy="34" r="3.6"/><circle cx="79" cy="52" r="3.6"/><circle cx="74" cy="34" r="3.6"/><circle cx="21" cy="72" r="3.6"/><circle cx="79" cy="72" r="3.6"/></g></svg>`;
    }
  };
})();
