<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Clothery — Shop</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet" />
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet">
  <link href="styles.css" rel="stylesheet" />
</head>
<body>
  <div class="w-100 bg-dark text-white small py-1">
    <div class="container">PRODUCTS</div>
  </div>
  <?php include 'navbar.php'; ?>

  <header class="hero-small text-white d-flex align-items-center" style="background-image:url('https://www.bria.com.ph/wp-content/uploads/2022/10/Furniture-Shopping-AllHome.jpg')">
    <div class="container">
      <div class="row">
        <div class="col-md-8">
          <h1 class="fw-bold">Shop — New Arrivals</h1>
          <p class="mb-0">Explore our handpicked clothing and accessories.</p>
        </div>
        <div class="col-md-4 text-md-end mt-3 mt-md-0">
        </div>
      </div>
    </div>
  </header>

  <main class="py-5">
    <div class="container">
      <!-- Dynamic product grid -->
      <div id="productGrid" class="row g-4">
        <!-- Products will be loaded here by script.js -->
      </div>
    </div>
  </main>

  <footer class="bg-light py-4 border-top text-center small text-muted">
    © 2025 FurniEshop
  </footer>

  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
  <script src="script.js"></script>
</body>
</html>
