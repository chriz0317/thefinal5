<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Furnis — Home</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet" />
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet">
  <link href="styles.css" rel="stylesheet" />
</head>
<body>
  <div class="w-100 bg-dark text-white small py-1">
    <div class="container">HOME</div>
  </div>
  <?php include 'navbar.php'; ?>

  <!-- HERO: two-column with left text and right image (matches screenshot) -->
  <header class="py-5">
    <div class="container">
      <div class="row align-items-center">
        <div class="col-lg-6">
          <h1 class="display-1 fw-bold" style="line-height:0.95;">ELEVATE<br>YOUR<br>SPACE<br>WITH OUR<br>FURNITURE</h1>
        </div>
        </div>
      </div>
    </div>
  </header>

  <main class="py-5">
    <div class="container">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2 class="h4 mb-0">Featured</h2>
        <small class="text-muted">Handpicked items for you</small>
      </div>

      <!-- Search and promo row -->
      <div class="row align-items-center mb-4">
        <div class="col-md-6">
          <div class="input-group">
            <span class="input-group-text bg-pale" style="background:#f1f1f1;border-radius:8px 0 0 8px;">🔍</span>
            <input id="searchInput" type="text" class="form-control" placeholder="search">
            <button id="searchBtn" class="btn btn-outline-secondary">Search</button>
          </div>
        </div>
        <div class="col-md-6 text-end">
          <h3 class="mb-0">shop now to elevate<br>your design</h3>
        </div>
      </div>

      <!-- Dynamic product grid -->
      <div id="productGrid" class="row g-4"></div>
      <hr class="my-5">
    </div>
  </main>

  <footer class="bg-light py-4 mt-auto border-top">
    <div class="container text-center text-muted small">
      © 2025 FurniEshop — Built with your home with amazign furnitures.
    </div>
  </footer>

  <!-- Image upload UI removed. To change images, edit the HTML or add your image files to the same folder. -->
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
  <script src="script.js"></script>
</body>
</html>
