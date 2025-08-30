document.addEventListener("DOMContentLoaded", () => {


    // Add smooth scroll behavior and click animations to all buttons
    const buttons = document.querySelectorAll("button")
  
    buttons.forEach((button) => {
      button.addEventListener("click", function (e) {
        // Add click animation
        this.style.transform = "scale(0.95)"
        setTimeout(() => {
          this.style.transform = ""
        }, 150)
      })
    })
  
    // Animate elements on scroll with Intersection Observer
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    }
  
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1"
          entry.target.style.transform = "translateY(0)"
        }
      })
    }, observerOptions)
  
    // Animate agent cards with staggered timing
    const agentCards = document.querySelectorAll(".agent-card")
    agentCards.forEach((card, index) => {
      card.style.opacity = "0"
      card.style.transform = "translateY(30px)"
      card.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`
      observer.observe(card)
    })
  
    const featurePoints = document.querySelectorAll(".feature-point")
    featurePoints.forEach((point, index) => {
      point.style.opacity = "0"
      point.style.transform = "translateX(-30px)"
      point.style.transition = `opacity 0.8s ease ${index * 0.2 + 0.5}s, transform 0.8s ease ${index * 0.2 + 0.5}s`
      observer.observe(point)
    })
  
    // Enhanced hover effects for buttons
    const primaryButtons = document.querySelectorAll(".btn-primary, .launch-btn")
    primaryButtons.forEach((button) => {
      button.addEventListener("mouseenter", function () {
        this.style.boxShadow = "0 8px 25px rgba(0, 0, 0, 0.15)"
      })
  
      button.addEventListener("mouseleave", function () {
        this.style.boxShadow = ""
      })
    })
  
    let ticking = false
  
    function updateParallax() {
      const scrolled = window.pageYOffset
      const heroImage = document.querySelector(".dashboard-image")
      if (heroImage) {
        const rate = scrolled * -0.1 // Reduced for subtlety
        heroImage.style.transform = `translateY(${rate}px) scale(1.02)`
      }
      ticking = false
    }
  
    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(updateParallax)
        ticking = true
      }
    })
  
    agentCards.forEach((card) => {
      card.addEventListener("mouseenter", function () {
        this.style.transform = "translateY(-8px) scale(1.02)"
        this.style.boxShadow = "0 20px 40px rgba(0, 0, 0, 0.1)"
      })
  
      card.addEventListener("mouseleave", function () {
        this.style.transform = "translateY(0) scale(1)"
        this.style.boxShadow = ""
      })
  
      // Add click interaction for agent cards
      card.addEventListener("click", function () {
        const agentType = this.dataset.agent
        console.log(`Agent clicked: ${agentType}`)
        // Future: Add modal or navigation to agent details
      })
    })
  
    const header = document.querySelector(".header")
    let lastScrollTop = 0
  
    window.addEventListener("scroll", () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop
  
      if (scrollTop > 100) {
        header.style.background = "rgba(255, 255, 255, 0.98)"
        header.style.boxShadow = "0 2px 20px rgba(0, 0, 0, 0.1)"
      } else {
        header.style.background = "rgba(255, 255, 255, 0.95)"
        header.style.boxShadow = "none"
      }
  
      lastScrollTop = scrollTop
    })
  })
  
  function handleGetStarted() {
    console.log("Get Started clicked - initiating demo flow")
    // Add smooth scroll to agents section or open demo modal
    const agentsSection = document.querySelector(".agents-section")
    if (agentsSection) {
      agentsSection.scrollIntoView({ behavior: "smooth" })
    }
  }
  
  function handleLaunchApp() {
    console.log("Launch App clicked - redirecting to application")
    // Add loading state and redirect logic
    const button = event.target
    const originalText = button.textContent
    button.textContent = "Launching..."
    button.disabled = true
  
    setTimeout(() => {
      button.textContent = originalText
      button.disabled = false
      // window.location.href = '/app'; // Uncomment when ready
    }, 2000)
  }
  
  document.addEventListener("DOMContentLoaded", () => {
    const getStartedBtn = document.querySelector(".btn-primary")
    const launchBtn = document.querySelector(".launch-btn")
  
    if (getStartedBtn) {
      getStartedBtn.addEventListener("click", handleGetStarted)
    }
  
    if (launchBtn) {
      launchBtn.addEventListener("click", handleLaunchApp)
    }
  })
  
  document.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      document.body.classList.add("keyboard-navigation")
    }
  })
  
  document.addEventListener("mousedown", () => {
    document.body.classList.remove("keyboard-navigation")
  })
  
  let scrollTimeout
  window.addEventListener("scroll", () => {
    if (scrollTimeout) {
      clearTimeout(scrollTimeout)
    }
  
    scrollTimeout = setTimeout(() => {
      // Additional scroll-based animations can be added here
    }, 10)
  })
  