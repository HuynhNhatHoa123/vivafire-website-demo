
  "use client";

  import Image from "next/image";
  import { useMemo, useState } from "react";
  import Link from "next/link";
  import Header from "@/components/Header";
  import { products } from "@/data/products";

  const ALL_CATEGORIES = "Tất cả sản phẩm";
  const ALL_BRANDS = "Tất cả thương hiệu";

  // 9 thương hiệu hiển thị trong bộ lọc
  const BRANDS = [
    "VIVAFIRE",
    "VIVADOORS",
    "VIVAIO",
    "VIVATEK",
    "VIVAPARKING",
    "VIVA PA",
    "VIVACOMMS",
    "COMELIT",
    "SANJIANG",
  ];

  // ===== MENU DANH MỤC: 5 nhóm lớn + mục con (theo bảng danh mục website) =====
  type SubCategory = { code: string; name: string; en: string };
  type CategoryGroup = {
    code: string;
    name: string;
    en: string;
    items: SubCategory[];
  };

  function makeGroup(
    code: string,
    name: string,
    en: string,
    items: [string, string][]
  ): CategoryGroup {
    return {
      code,
      name,
      en,
      items: items.map(([itemName, itemEn], index) => ({
        code: `${code}.${index + 1}`,
        name: itemName,
        en: itemEn,
      })),
    };
  }

  const CATEGORY_GROUPS: CategoryGroup[] = [
    makeGroup("1", "Hệ thống báo cháy", "Fire Alarm System", [
      ["Tủ trung tâm báo cháy", "Fire Alarm Control Panel"],
      ["Tủ nguồn phụ", "Power Supply Unit"],
      ["Đầu báo cháy thường", "Conventional Detectors"],
      ["Đầu báo cháy địa chỉ", "Addressable Detectors"],
      ["Nút nhấn báo cháy", "Manual Call Point"],
      ["Chuông, còi, đèn báo cháy", "Bells, Sounders & Strobes"],
      ["Module", "Modules"],
      ["Điện thoại khẩn cấp", "Emergency Telephone"],
      ["Bảng hiển thị báo cháy", "Mimic Panel"],
      ["Phần mềm giám sát", "Monitoring Software"],
      ["Thiết bị truyền tin báo cháy", "Fire Alarm Transmitter"],
      ["Phụ kiện báo cháy", "Accessories"],
    ]),
    makeGroup("2", "Hệ thống chữa cháy", "Fire Fighting System", [
      ["Van", "Valves"],
      ["Phụ kiện ống thép", "Steel Pipe Fittings"],
      ["Đầu phun sprinkler", "Sprinklers"],
      ["Tủ chữa cháy", "Fire Hose Cabinets"],
      ["Họng nước chữa cháy", "Fire Hose Valves"],
      ["Cuộn vòi chữa cháy", "Fire Hoses"],
      ["Lăng phun", "Nozzles"],
      ["Trụ chữa cháy ngoài nhà", "Fire Hydrants"],
      ["Bình chữa cháy", "Fire Extinguishers"],
    ]),
    makeGroup("3", "Cửa & màng ngăn cháy", "Fire Doors & Fire Curtains", [
      ["Cửa thép", "Steel Doors"],
      ["Cửa chống cháy", "Fire-Rated Doors"],
      ["Cửa cuốn, màng ngăn cháy", "Fire Shutters & Curtains"],
    ]),
    makeGroup("4", "Hệ thống điện & điện nhẹ", "Electrical & ELV Systems", [
      ["Công tắc, ổ cắm", "Switches & Sockets"],
      ["Thang máng cáp", "Cable Trays & Ladders"],
      ["Cáp mạng", "Copper Network Cables"],
      [
        "Phụ kiện mạng (patch panel, patch cord, nhân mạng, mặt & đế âm)",
        "Copper Connectivity",
      ],
      ["Cáp quang", "Fiber Optic Cables"],
      ["ODF (hộp phối quang)", "Optical Distribution Frame"],
      [
        "Phụ kiện quang (dây nhảy, pigtail, adapter)",
        "Fiber Connectivity",
      ],
      ["Tủ rack", "Rack Cabinets"],
      ["Hộp ELV (multimedia box)", "ELV Box"],
      [
        "Cáp tín hiệu (cáp loa, cáp điều khiển, cáp chống cháy)",
        "ELV & Fire Resistant Cables",
      ],
      ["Hệ thống âm thanh công cộng", "Public Address System"],
      ["Hệ thống Video Door Phone", "Video Door Phone System"],
      ["Hệ thống bãi đỗ xe", "Car Parking System"],
      ["Barrier", "Barrier Gates"],
      ["Camera quan sát", "CCTV Cameras"],
    ]),
    makeGroup(
      "5",
      "Hệ thống điều hòa không khí, thông gió",
      "HVAC System",
      [
        ["Motorized Damper", "Motorized Dampers"],
        ["Damper", "Dampers"],
        ["Fire Damper", "Fire Dampers"],
        ["Miệng gió, Louver, VCD", "Air Grilles, Louvers & VCD"],
        ["Van xả áp PRD, MD", "Pressure Relief Dampers (PRD, MD)"],
        ["Van 1 chiều NRD", "Non-Return Dampers (NRD)"],
      ]
    ),
  ];

  // Tra cứu: tên danh mục (VN hoặc EN, không dấu) -> mã mục con / mã nhóm
  const SUB_LOOKUP = new Map<string, string>();
  const GROUP_LOOKUP = new Map<string, string>();

  function addLookup(map: Map<string, string>, label: string, code: string) {
    // Thêm cả bản đầy đủ và bản bỏ phần trong ngoặc
    [label, label.replace(/\s*\(.*\)\s*/g, " ")].forEach((text) => {
      const key = normalize(text);
      if (key && !map.has(key)) map.set(key, code);
    });
  }

  CATEGORY_GROUPS.forEach((group) => {
    addLookup(GROUP_LOOKUP, group.name, group.code);
    addLookup(GROUP_LOOKUP, group.en, group.code);

    group.items.forEach((item) => {
      addLookup(SUB_LOOKUP, item.name, item.code);
      addLookup(SUB_LOOKUP, item.en, item.code);
    });
  });

  function classifyCategory(category: string | null | undefined): {
    group: string | null;
    sub: string | null;
  } {
    const key = normalize(category);
    const sub = SUB_LOOKUP.get(key) ?? null;

    if (sub) return { group: sub.split(".")[0], sub };

    return { group: GROUP_LOOKUP.get(key) ?? null, sub: null };
  }

  function matchesSelection(
    category: string | null | undefined,
    selection: string
  ) {
    if (selection === ALL_CATEGORIES) return true;

    const { group, sub } = classifyCategory(category);

    return selection.includes(".") ? sub === selection : group === selection;
  }

  // Chuẩn hóa tiếng Việt để tìm kiếm không phân biệt dấu
  function normalize(value: string | null | undefined) {
    return (value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, " ");
  }

  // So khớp thương hiệu, bỏ qua khoảng trắng (VIVA PA = VIVAPA)
  function compactBrand(value: string | null | undefined) {
    return normalize(value).replace(/\s/g, "");
  }

  export default function ProductsPage() {
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState(ALL_CATEGORIES);
    const [brand, setBrand] = useState(ALL_BRANDS);
    const [sort, setSort] = useState("name");

    // Nhóm đang mở rộng trong menu trái
    const [openGroups, setOpenGroups] = useState<string[]>([]);

    // Đếm số sản phẩm của từng nhóm / mục con
    const counts = useMemo(() => {
      const result: Record<string, number> = {};
      const add = (key: string) => {
        result[key] = (result[key] ?? 0) + 1;
      };

      products.forEach((product) => {
        const { group, sub } = classifyCategory(product.category);

        if (group) add(group);
        if (sub) add(sub);
      });

      return result;
    }, []);

    // Dữ liệu hiển thị cho menu trái
    const sidebarGroups = CATEGORY_GROUPS.map((group) => ({
      code: group.code,
      name: group.name,
      items: group.items.map((item) => ({ code: item.code, name: item.name })),
    }));

    // Tên hiển thị của mục đang chọn
    const getCategoryLabel = (selection: string) => {
      for (const group of CATEGORY_GROUPS) {
        if (group.code === selection) return group.name;

        const item = group.items.find((entry) => entry.code === selection);
        if (item) return item.name;
      }

      return selection;
    };

    const toggleGroup = (code: string) =>
      setOpenGroups((prev) =>
        prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code]
      );

    // Bấm vào nhóm: lọc theo nhóm và mở các mục con
    const selectGroup = (code: string) => {
      setCategory(code);
      setOpenGroups((prev) => (prev.includes(code) ? prev : [...prev, code]));
    };

    // LỌC SẢN PHẨM NGAY KHI GÕ HOẶC CHỌN DANH MỤC
    const filteredProducts = useMemo(() => {
      const keyword = normalize(search);

      let result = products.filter((product) => {
        // Kiểm tra danh mục được chọn
        const matchesCategory = matchesSelection(product.category, category);

        // Kiểm tra thương hiệu được chọn
        const matchesBrand =
          brand === ALL_BRANDS ||
          compactBrand(product.brand) === compactBrand(brand);

        // Nội dung được phép tìm kiếm
        const searchableText = normalize(
          [
            product.name,
            product.title,
            product.model,
            product.brand,
            product.category,
            product.description,
            ...(product.codes ?? []),
          ].join(" ")
        );

        // Kiểm tra từ khóa
        const matchesSearch =
          keyword === "" || searchableText.includes(keyword);

        return matchesCategory && matchesBrand && matchesSearch;
      });

      // Sắp xếp tên sản phẩm A–Z
      result.sort((a, b) =>
        normalize(a.name).localeCompare(normalize(b.name), "vi")
      );

      return result;
    }, [search, category, brand]);

    // Xóa toàn bộ bộ lọc
    const resetFilters = () => {
      setSearch("");
      setCategory(ALL_CATEGORIES);
      setBrand(ALL_BRANDS);
      setSort("name");
    };

    return (
      <main className="min-h-screen bg-[#F5F6F8] text-[#19202B]">
        <Header />

        {/* HERO */}
        <section className="relative overflow-hidden bg-[#19202B] text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -top-12 h-56 w-56 rounded-full border border-white/10"
          />

          <div className="relative mx-auto max-w-7xl px-5 py-11 lg:px-8 lg:py-14">
            <div className="text-sm text-[#D1D5DB]">
              <Link href="/" className="transition hover:text-white">
                Trang chủ
              </Link>
              <span className="mx-2 text-white/50">/</span>
              <span className="text-white">Sản phẩm</span>
            </div>

            <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_300px] lg:items-end">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF8B14]">
                  VIVAFIRE · PRODUCT CATALOGUE
                </div>

                <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                  Danh mục sản phẩm
                </h1>

                <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75 sm:text-base sm:leading-8">
                  Tra cứu danh mục cửa thép, cửa chống cháy, thiết bị điện và vật
                  tư hạ tầng mạng VIVAIO theo mã hàng, thương hiệu và nhóm sản phẩm.
                </p>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur-sm">
                <div className="text-sm text-white/70">
                  Sản phẩm tìm thấy
                </div>

                <div className="mt-1.5 text-3xl font-semibold tracking-tight">
                  {filteredProducts.length.toString().padStart(2, "0")}
                  <span className="ml-2 text-sm font-medium text-white/70">
                    kết quả
                  </span>
                </div>

                
              </div>
            </div>
          </div>
        </section>

        {/* SEARCH */}
        <section className="border-b border-[#E3E6EB] bg-white">
          <div className="mx-auto max-w-7xl px-5 py-5 lg:px-8">
            <label
              htmlFor="product-search"
              className="mb-2.5 block text-sm font-semibold text-[#19202B]"
            >
              Tìm theo tên, mã sản phẩm, thương hiệu hoặc mô tả
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-[#8A919C]">
                  ⌕
                </span>

                <input
                  id="product-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Nhập tên sản phẩm, mã hàng, thương hiệu..."
                  autoComplete="off"
                  className="w-full rounded-lg border border-[#E3E6EB] bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-[#9AA0A9] focus:border-[#FF8B14] focus:ring-4 focus:ring-[#FF8B14]/10"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Xóa từ khóa tìm kiếm"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#8A919C] hover:bg-[#F1F2F4] hover:text-[#19202B]"
                  >
                    ✕
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-[#E3E6EB] px-4 py-3 text-sm font-semibold text-[#5B6472] transition hover:border-[#FFB45C] hover:bg-[#FFF8F1] hover:text-[#E66F00]"
              >
                Xóa bộ lọc
              </button>

              <Link
                href="/lien-he"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FF8B14] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#E66F00]"
              >
                Yêu cầu báo giá ↗
              </Link>
            </div>
          </div>
        </section>

        {/* CATALOGUE */}
        <section className="mx-auto max-w-7xl px-5 py-9 lg:px-8 lg:py-12">
          <div className="grid gap-7 lg:grid-cols-[270px_1fr]">

            {/* SIDEBAR - DANH MỤC */}
            <aside>
              <div className="rounded-xl border border-[#E3E6EB] bg-white p-5">
                <h2 className="text-base font-bold text-[#19202B]">
                  Danh mục sản phẩm
                </h2>

                <div className="mt-4 max-h-[620px] space-y-1 overflow-y-auto pr-1">
                  {/* TẤT CẢ */}
                  <button
                    type="button"
                    onClick={() => setCategory(ALL_CATEGORIES)}
                    aria-pressed={category === ALL_CATEGORIES}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                      category === ALL_CATEGORIES
                        ? "bg-[#FFF1E3] font-semibold text-[#E66F00]"
                        : "text-[#5B6472] hover:bg-[#F5F6F8] hover:text-[#E66F00]"
                    }`}
                  >
                    <span className="leading-5">{ALL_CATEGORIES}</span>

                    <span
                      className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] ${
                        category === ALL_CATEGORIES
                          ? "bg-white text-[#E66F00]"
                          : "text-[#8A919C]"
                      }`}
                    >
                      {products.length}
                    </span>
                  </button>

                  {/* CÁC NHÓM LỚN */}
                  {sidebarGroups.map((group) => {
                    const isOpen = openGroups.includes(group.code);
                    const isActive = category === group.code;

                    return (
                      <div key={group.code}>
                        <div
                          className={`flex items-center rounded-lg transition ${
                            isActive ? "bg-[#FFF1E3]" : "hover:bg-[#F5F6F8]"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => selectGroup(group.code)}
                            aria-pressed={isActive}
                            className={`flex min-w-0 flex-1 items-center justify-between gap-3 px-3 py-2.5 text-left text-sm ${
                              isActive
                                ? "font-semibold text-[#E66F00]"
                                : "font-semibold text-[#19202B] hover:text-[#E66F00]"
                            }`}
                          >
                            <span className="leading-5">{group.name}</span>

                            <span
                              className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-normal ${
                                isActive
                                  ? "bg-white text-[#E66F00]"
                                  : "text-[#8A919C]"
                              }`}
                            >
                              {counts[group.code] ?? 0}
                            </span>
                          </button>

                          {group.items.length > 0 && (
                            <button
                              type="button"
                              onClick={() => toggleGroup(group.code)}
                              aria-expanded={isOpen}
                              aria-label={`${isOpen ? "Thu gọn" : "Mở rộng"} ${group.name}`}
                              className="shrink-0 px-2.5 py-2.5 text-[10px] text-[#8A919C] transition hover:text-[#E66F00]"
                            >
                              {isOpen ? "▲" : "▼"}
                            </button>
                          )}
                        </div>

                        {/* MỤC CON */}
                        {isOpen && group.items.length > 0 && (
                          <div className="ml-3 mt-1 space-y-0.5 border-l border-[#E3E6EB] pl-2">
                            {group.items.map((item) => {
                              const isItemActive = category === item.code;

                              return (
                                <button
                                  type="button"
                                  key={item.code}
                                  onClick={() => setCategory(item.code)}
                                  aria-pressed={isItemActive}
                                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-[13px] transition ${
                                    isItemActive
                                      ? "bg-[#FFF1E3] font-semibold text-[#E66F00]"
                                      : "text-[#5B6472] hover:bg-[#F5F6F8] hover:text-[#E66F00]"
                                  }`}
                                >
                                  <span className="leading-5">{item.name}</span>

                                  <span
                                    className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] ${
                                      isItemActive
                                        ? "bg-white text-[#E66F00]"
                                        : "text-[#8A919C]"
                                    }`}
                                  >
                                    {counts[item.code] ?? 0}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="my-5 border-t border-[#E3E6EB]" />

                <h3 className="text-sm font-bold text-[#19202B]">
                  Hỗ trợ khách hàng
                </h3>

                <p className="mt-2.5 text-sm leading-6 text-[#6B7280]">
                  Chưa xác định được mã hàng phù hợp? Gửi danh sách thiết bị hoặc
                  BOQ để đội ngũ tư vấn hỗ trợ.
                </p>

                <Link
                  href="/lien-he"
                  className="mt-4 inline-flex w-full items-center justify-center rounded-lg border border-[#FFCF9C] px-3 py-2.5 text-sm font-semibold text-[#E66F00] transition hover:border-[#FF8B14] hover:bg-[#FFF8F1]"
                >
                  Liên hệ tư vấn ↗
                </Link>
              </div>
            </aside>

            {/* PRODUCT GRID */}
            <div>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-[#19202B] sm:text-2xl">
                    {category === ALL_CATEGORIES
                      ? "Thiết bị & vật tư"
                      : getCategoryLabel(category)}
                  </h2>

                  <p className="mt-1.5 text-sm text-[#7A8490]">
                    Tìm thấy {filteredProducts.length} / {products.length} sản phẩm
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label
                    htmlFor="sort-products"
                    className="shrink-0 text-sm text-[#6B7280]"
                  >
                    Sắp xếp
                  </label>

                  <select
                    id="sort-products"
                    value={sort}
                    onChange={(event) => setSort(event.target.value)}
                    className="min-w-40 rounded-lg border border-[#E3E6EB] bg-white px-3 py-2.5 text-sm text-[#374151] outline-none focus:border-[#FF8B14] focus:ring-4 focus:ring-[#FF8B14]/10"
                  >
                    <option value="name">Tên sản phẩm A–Z</option>
                  </select>

                  <label
                    htmlFor="filter-brand"
                    className="shrink-0 text-sm text-[#6B7280]"
                  >
                    Thương hiệu
                  </label>

                  <select
                    id="filter-brand"
                    value={brand}
                    onChange={(event) => setBrand(event.target.value)}
                    className="min-w-40 rounded-lg border border-[#E3E6EB] bg-white px-3 py-2.5 text-sm text-[#374151] outline-none focus:border-[#FF8B14] focus:ring-4 focus:ring-[#FF8B14]/10"
                  >
                    <option value={ALL_BRANDS}>{ALL_BRANDS}</option>
                    {BRANDS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* HIỂN THỊ DANH MỤC ĐANG CHỌN */}
              {(category !== ALL_CATEGORIES || brand !== ALL_BRANDS || search.trim()) && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[#7A8490]">
                    Đang lọc:
                  </span>

                  {category !== ALL_CATEGORIES && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#FFF1E3] px-3 py-1.5 text-xs font-semibold text-[#E66F00]">
                      {getCategoryLabel(category)}
                      <button
                        type="button"
                        onClick={() => setCategory(ALL_CATEGORIES)}
                        aria-label="Bỏ lọc danh mục"
                      >
                        ✕
                      </button>
                    </span>
                  )}

                  {brand !== ALL_BRANDS && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#FFF1E3] px-3 py-1.5 text-xs font-semibold text-[#E66F00]">
                      {brand}
                      <button
                        type="button"
                        onClick={() => setBrand(ALL_BRANDS)}
                        aria-label="Bỏ lọc thương hiệu"
                      >
                        ✕
                      </button>
                    </span>
                  )}

                  {search.trim() && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#F0F1F3] px-3 py-1.5 text-xs font-semibold text-[#525B66]">
                      Từ khóa: {search}
                      <button
                        type="button"
                        onClick={() => setSearch("")}
                        aria-label="Xóa từ khóa"
                      >
                        ✕
                      </button>
                    </span>
                  )}
                </div>
              )}

              {/* DANH SÁCH SẢN PHẨM */}
              {filteredProducts.length > 0 ? (
                <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredProducts.map((product) => {
                    const image = product.images?.[0];
                    const visibleCodes = (product.codes ?? []).slice(0, 3);
                    const extraCodes = Math.max(
                      (product.codes?.length ?? 0) - 3,
                      0
                    );

                    return (
                      <article
                        key={product.slug}
                        className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#E3E6EB] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#FFCF9C] hover:shadow-[0_14px_35px_rgba(31,48,65,0.09)]"
                      >
                        <Link
                          href={`/san-pham/${product.slug}`}
                          className="block"
                        >
                          <div className="relative h-52 overflow-hidden bg-[#F1F2F4]">
                            {image ? (
                              <Image
                                src={image}
                                alt={product.name || product.title || "Sản phẩm"}
                                fill
                                unoptimized
                                sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                className="object-contain p-3 transition duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-[#F7F7F7] to-[#E9EBEE] text-[#8A919C]">
                                <span className="text-4xl">▧</span>
                                <span className="mt-2 text-xs">
                                  Chưa có hình ảnh
                                </span>
                              </div>
                            )}

                            <span className="absolute left-3 top-3 rounded-md border border-white/80 bg-white/95 px-2.5 py-1.5 text-[10px] font-bold tracking-wide text-[#19202B]">
                              {product.brand}
                            </span>

                            {product.images && product.images.length > 1 && (
                              <span className="absolute bottom-3 right-3 rounded-md bg-[#19202B]/75 px-2 py-1 text-[10px] font-semibold text-white">
                                {product.images.length} hình ảnh
                              </span>
                            )}
                          </div>
                        </Link>

                        <div className="flex flex-1 flex-col p-4">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[11px] font-semibold leading-5 text-[#E66F00]">
                              {product.category}
                            </span>

                            <span className="shrink-0 text-[10px] font-medium text-[#8A919C]">
                              {product.brand}
                            </span>
                          </div>

                          <Link
                            href={`/san-pham/${product.slug}`}
                            className="mt-2 block text-base font-bold leading-6 text-[#19202B] transition hover:text-[#E66F00]"
                          >
                            {product.name}
                          </Link>

                          {product.title && product.title !== product.name && (
                            <p className="mt-1 text-xs font-medium leading-5 text-[#7B8490]">
                              {product.title}
                            </p>
                          )}

                          <div className="mt-2 text-[11px] leading-5 text-[#7B8490]">
                            <span className="font-semibold text-[#525B66]">
                              Mã hàng:{" "}
                            </span>

                            {visibleCodes.length > 0
                              ? visibleCodes.join(", ")
                              : product.model || "Đang cập nhật"}

                            {extraCodes > 0
                              ? ` và ${extraCodes} mã khác`
                              : ""}
                          </div>

                          <p className="mt-3 min-h-[66px] flex-1 text-sm leading-6 text-[#6B7280]">
                            {product.description ||
                              "Thông tin chi tiết vui lòng liên hệ VIVAFIRE."}
                          </p>

                          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#E3E6EB] pt-3.5">
                            <Link
                              href={`/san-pham/${product.slug}`}
                              className="rounded-lg border border-[#E3E6EB] px-3 py-2.5 text-center text-xs font-semibold text-[#374151] transition hover:border-[#FFB45C] hover:bg-[#FFF8F1] hover:text-[#E66F00]"
                            >
                              Chi tiết
                            </Link>

                            <Link
                              href={`/lien-he?product=${encodeURIComponent(
                                product.model ||
                                product.codes?.[0] ||
                                product.slug
                              )}`}
                              className="rounded-lg bg-[#FF8B14] px-3 py-2.5 text-center text-xs font-semibold text-white transition hover:bg-[#E66F00]"
                            >
                              Báo giá ↗
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                /* KHÔNG CÓ SẢN PHẨM */
                <div className="mt-6 rounded-xl border border-dashed border-[#D1D5DB] bg-white px-6 py-14 text-center">
                  <div className="text-4xl text-[#9CA3AF]">⌕</div>

                  <h3 className="mt-4 text-lg font-bold text-[#19202B]">
                    Không tìm thấy sản phẩm
                  </h3>

                  <p className="mt-2 text-sm text-[#6B7280]">
                    Không có sản phẩm phù hợp với từ khóa hoặc danh mục bạn chọn.
                    Vui lòng thử lại.
                  </p>

                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 rounded-lg bg-[#FF8B14] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#E66F00]"
                  >
                    Hiển thị tất cả sản phẩm
                  </button>
                </div>
              )}

              {/* BÁO GIÁ */}
              <div className="mt-8 rounded-xl border border-[#E3E6EB] bg-[#FFF8F1] p-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6">
                <div>
                  <h3 className="font-bold text-[#19202B]">
                    Bạn cần báo giá nhiều thiết bị?
                  </h3>

                  <p className="mt-1.5 text-sm leading-6 text-[#5B6472]">
                    Gửi danh sách mã hàng hoặc hồ sơ BOQ để trao đổi về nhu cầu
                    của công trình.
                  </p>
                </div>

                <Link
                  href="/lien-he"
                  className="mt-4 inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#FF8B14] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#E66F00] sm:mt-0"
                >
                  Gửi yêu cầu ↗
                </Link>
              </div>
            </div>
          </div>
        </section>

{/* FOOTER */}
<footer className="bg-[#19202B] py-12 text-white sm:py-14">
  <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr] lg:gap-10">

      {/* CỘT 1: LOGO VÀ GIỚI THIỆU */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center"
          aria-label="VIVAFIRE - Trang chủ"
        >
          <img
            src="/images/vivafire/logo-vivafire.png"
            alt="VIVAFIRE"
            className="h-12 w-auto max-w-[230px] object-contain object-left"
          />
        </Link>

        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#B9C0CA]">
          Giải pháp kỹ thuật PCCC
        </p>

        <p className="mt-4 max-w-[40ch] text-[15px] leading-6 text-[#B9C0CA]">
          Kỷ luật trong thực thi, năng lực trong kỹ thuật và
          chính trực trong từng cam kết.
        </p>
      </div>

      {/* CỘT 2: KHÁM PHÁ */}
      <div>
        <h3 className="mb-3.5 text-[15px] font-bold">
          Khám phá
        </h3>

        <ul className="grid gap-2.5 text-[15px] text-[#B9C0CA]">
          <li>
            <Link
              className="transition-colors hover:text-[#FF8B14]"
              href="/san-pham"
            >
              Sản phẩm
            </Link>
          </li>

          <li>
            <Link
              className="transition-colors hover:text-[#FF8B14]"
              href="/giai-phap"
            >
              Giải pháp
            </Link>
          </li>

          <li>
            <Link
              className="transition-colors hover:text-[#FF8B14]"
              href="/dich-vu"
            >
              Dịch vụ
            </Link>
          </li>

          <li>
            <Link
              className="transition-colors hover:text-[#FF8B14]"
              href="/du-an"
            >
              Dự án
            </Link>
          </li>
        </ul>
      </div>

      {/* CỘT 3: VỀ VIVAFIRE */}
      <div>
        <h3 className="mb-3.5 text-[15px] font-bold">
          Về VIVAFIRE
        </h3>

        <ul className="grid gap-2.5 text-[15px] text-[#B9C0CA]">
          <li>
            <Link
              className="transition-colors hover:text-[#FF8B14]"
              href="/gioi-thieu"
            >
              Giới thiệu công ty
            </Link>
          </li>

          <li>
            <Link
              className="transition-colors hover:text-[#FF8B14]"
              href="/tai-lieu"
            >
              Tài liệu kỹ thuật
            </Link>
          </li>

          <li>
            <Link
              className="transition-colors hover:text-[#FF8B14]"
              href="/lien-he"
            >
              Liên hệ
            </Link>
          </li>
        </ul>
      </div>

      {/* CỘT 4: THÔNG TIN LIÊN HỆ */}
      <div>
        <h3 className="mb-4 text-[15px] font-bold">
          Thông tin liên hệ
        </h3>

        <ul className="grid gap-3 break-words text-sm leading-6 text-[#B9C0CA]">

          <li>
            <strong className="font-semibold leading-6 text-white">
              CÔNG TY CỔ PHẦN DỊCH VỤ CÔNG NGHỆ VIVAFIRE
            </strong>
          </li>

          <li>
            <span className="font-medium text-white">
              Địa chỉ:
            </span>{" "}
            94 Lê Thị Ánh, Phường Đông Hưng Thuận,
            TP. Hồ Chí Minh
          </li>

          <li>
            <span className="font-medium text-white">
              Văn phòng giao dịch:
            </span>{" "}
            27/4 Trường Chinh, P. Đông Hưng Thuận,
            TP. Hồ Chí Minh
          </li>

          <li>
            <span className="font-medium text-white">
              Tel:
            </span>{" "}
            <a
              href="tel:0357888246"
              className="transition-colors hover:text-[#FF8B14]"
            >
              0357.888.246
            </a>
          </li>

          <li>
            <span className="font-medium text-white">
              Email:
            </span>{" "}
            <a
              href="mailto:commercial@vivafires.com"
              className="break-all transition-colors hover:text-[#FF8B14]"
            >
              commercial@vivafires.com
            </a>
          </li>

          <li>
            <span className="font-medium text-white">
              Website:
            </span>{" "}
            <a
              href="https://vivafires.com"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#FF8B14]"
            >
              www.vivafires.com
            </a>
          </li>

          <li>
            <span className="font-medium text-white">
              MST:
            </span>{" "}
            0316732553
          </li>

        </ul>
      </div>
    </div>

    {/* BẢN QUYỀN */}
    <div className="mt-10 flex flex-col justify-between gap-3 border-t border-white/10 pt-5 text-xs leading-5 text-[#B9C0CA] sm:flex-row sm:items-center">
      <span>
        © 2026 VIVAFIRE. All rights reserved.
      </span>

      <span>
        Danh mục sản phẩm
      </span>
    </div>
  </div>
</footer>

        
      </main>
    );
  }
