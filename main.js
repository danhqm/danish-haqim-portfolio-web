if (location.pathname === "/awards") history.replaceState(null, "", "/about");

const appData = {
	projects: []
};

/* ==============================
   ANIMATIONS
============================== */

function stagger(selector, delay = 0.1, startDelay = 0, scope = document) {
	const elements = scope.querySelectorAll(selector);

	elements.forEach((element, index) => {
		element.style.setProperty(
			"--stagger-delay",
			`${startDelay + index * delay}s`
		);
	});
}

function scrollIn(delay = 0.08) {
	const groups = document.querySelectorAll(".scroll-in-group");
	const borders = document.querySelectorAll(".border");
	const fadeElements = document.querySelectorAll(
		".project-card, .project-image"
	);

	groups.forEach((group) => {
		group.querySelectorAll(".scroll-in").forEach((element) => {
			element.classList.remove("is-visible");
			element.style.removeProperty("--stagger-delay");
		});
	});

	borders.forEach((border) => {
		border.classList.remove("is-visible");
	});

	fadeElements.forEach((element) => {
		element.classList.remove("is-visible");
	});

	const observer = new IntersectionObserver((entries) => {
		entries.forEach((entry) => {
			if (!entry.isIntersecting) return;

			if (entry.target.classList.contains("scroll-in-group")) {
				entry.target.querySelectorAll(".scroll-in").forEach((element, index) => {
					element.style.setProperty(
						"--stagger-delay",
						`${index * delay}s`
					);

					element.classList.add("is-visible");
				});
			} else {
				entry.target.classList.add("is-visible");
			}

			observer.unobserve(entry.target);
		});
	}, {
		threshold: 0
	});

	groups.forEach((group) => observer.observe(group));
	borders.forEach((border) => observer.observe(border));
	fadeElements.forEach((element) => observer.observe(element));
}

function aboutPhotoScale() {
	const photo = document.querySelector(".about-photo");

	if (!photo) return;

	if (photo.dataset.scaleInitialized) return;

	photo.dataset.scaleInitialized = "true";

	function update() {
		const scrollTop = window.scrollY;
		const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

		const progress = Math.min(
			Math.max(scrollTop / maxScroll, 0),
			1
		);

		const scale = 1.3 - (progress * 0.3);

		photo.style.transform = `scale(${scale})`;
	}

	window.addEventListener("scroll", update, { passive: true });

	update();
}

function homeTitleAnimation() {
	const box1 = document.querySelector(".home-title-box-1");
	const box2 = document.querySelector(".home-title-box-2");
	const imageBox = document.querySelector(".home-title-image-box");

	if (!box1 || !box2 || !imageBox) return;

	box1.classList.remove("is-animated");
	box2.classList.remove("is-animated");
	imageBox.classList.remove("is-animated");

	void document.body.offsetWidth;

	setTimeout(() => {
		box1.classList.add("is-animated");
		box2.classList.add("is-animated");
	}, 700);

	setTimeout(() => {
		imageBox.classList.add("is-animated");
	}, 1100);
}

function startHomeTitleAnimation() {
	const images = document.querySelectorAll(
		".home-title-image-1, .home-title-image-2, .home-title-image-3, .home-title-image-4"
	);

	images.forEach((image) => {
		image.classList.remove("is-animated");
	});

	void document.querySelector(".page-home")?.offsetWidth;

	images.forEach((image) => {
		image.classList.add("is-animated");
	});
}

/* ==============================
   LOADER
============================== */

async function loader() {
	const loaderElement = document.querySelector(".loader");
	const counter = document.querySelector(".loader-counter");

	if (!loaderElement || !counter) return;

	try {
		const projectsResponse = await fetch("/data/project.json");

		appData.projects = await projectsResponse.json();

		renderProjects();
		renderProjectPages();

		const images = [...document.querySelectorAll("img[src]")];
		let loaded = 0;

		const updateProgress = () => {
			loaded++;
			counter.textContent = `${Math.round((loaded / images.length) * 100)}%`;
		};

		if (images.length) {
			await Promise.all(
				images.map((image) => new Promise((resolve) => {
					const done = () => {
						if (image.dataset.preloaded) return;

						image.dataset.preloaded = "true";
						updateProgress();
						resolve();
					};

					if (image.complete && image.naturalWidth > 0) {
						if (image.decode) {
							image.decode().catch(() => {}).finally(done);
						} else {
							done();
						}

						return;
					}

					image.addEventListener("load", done, { once: true });
					image.addEventListener("error", done, { once: true });
				}))
			);
		}
	} catch (error) {
		console.error("Erreur lors du chargement du site :", error);
	}

	requestAnimationFrame(() => {
		counter.textContent = "100%";
		loaderElement.classList.add("is-loaded");

		setTimeout(() => {
			loaderElement.remove();
		}, 1000);
	});
}

/* ==============================
   NAVIGATION
============================== */

function pageTransition() {
	const transitionWrapper = document.querySelector(".transition-wrapper");
	const transitionOverlay = document.querySelector(".transition-overlay");
	const transitionBlock = document.querySelector(".transition-block");
	const transitionBack = document.querySelector(".transition-back");

	if (!transitionWrapper || !transitionOverlay) return;

	const pages = {
		"/": ".page-home",
		"/work": ".page-work",
		"/about": ".page-about",
		"/project": ".page-project"
	};

	function getPage() {
		const path = window.location.pathname;

		if (path.startsWith("/project")) return ".page-project";

		return pages[path] || ".page-home";
	}

	function showProject(id) {
		const projects = document.querySelectorAll(".page-project .project");

		projects.forEach((project) => {
			project.style.display =
				project.dataset.projectId === id ? "" : "none";
		});
	}

	function showPage(selector) {
		document.querySelectorAll("main > section").forEach((page) => {
			page.style.display = page.matches(selector) ? "block" : "none";
		});

		if (selector === ".page-project") {
			const id = new URLSearchParams(window.location.search).get("id");
			showProject(id);
		}

		if (selector === ".page-home") {
			setTimeout(() => {
				startHomeTitleAnimation();
			}, 1100);
		}
	}

	function resetTransition() {
		transitionWrapper.classList.remove("page-exit");
		transitionOverlay.classList.remove("transition");
		transitionBlock?.classList.remove("transition-in");
		transitionBack?.classList.remove("transition-active");
	}

	function replayAnimations(selector) {
		const scope = document.querySelector(selector);

		if (!scope) return;

		const navElements = document.querySelectorAll(".nav-in");
		const burgerButton = document.querySelector(".burger-button");
		const animatedElements = scope.querySelectorAll(
			".home-title-letter, .text-in, .scroll-in, .el-in, .project-card"
		);

		navElements.forEach((element) => {
			element.style.animation = "none";
		});

		animatedElements.forEach((element) => {
			element.style.animation = "none";
		});

		burgerButton?.classList.remove("is-animated");

		void document.body.offsetWidth;

		navElements.forEach((element) => {
			element.style.animation = "";
		});

		animatedElements.forEach((element) => {
			element.style.animation = "";
		});

		burgerButton?.classList.add("is-animated");
	}

	function navigate(url, addToHistory = true) {
		const target = new URL(url, window.location.origin);

		if (addToHistory) {
			window.history.pushState(
				{},
				"",
				target.pathname + target.search
			);
		}

		transitionWrapper.classList.add("page-exit");
		transitionOverlay.classList.add("transition");
		transitionBlock?.classList.add("transition-in");
		transitionBack?.classList.add("transition-active");

		setTimeout(() => {
			const selector = getPage();

			showPage(selector);
			window.scrollTo(0, 0);

			resetTransition();
			replayAnimations(selector);
			initAnimations(selector);

			if (selector === ".page-home") {
				homeTitleAnimation();
			}

		}, 1000);
	}

	document.addEventListener("click", (event) => {
		const link = event.target.closest("a.anchor");

		if (!link) return;

		const url = new URL(link.href, window.location.origin);

		if (
			link.target === "_blank" ||
			link.hasAttribute("download") ||
			url.hash ||
			url.origin !== window.location.origin
		) {
			return;
		}

		event.preventDefault();

		if (document.body.classList.contains("menu-open")) {
			const menu = document.querySelector(".burger-mobile");
			const button = document.querySelector(".burger-button");

			menu?.classList.add("is-closing");
			menu?.classList.remove("is-open");
			button?.classList.remove("is-open");
			document.body.classList.remove("menu-open");

			setTimeout(() => {
				if (!menu?.classList.contains("is-open")) {
					menu?.classList.remove("is-closing");
					menu.style.visibility = "hidden";
				}
			}, 900);
		}

		navigate(url);
	});

	window.addEventListener("popstate", () => {
		const selector = getPage();

		showPage(selector);
		window.scrollTo(0, 0);
		replayAnimations(selector);
		initAnimations(selector);
		if (selector === ".page-home") {
			homeTitleAnimation();
		}
	});

	const initialPage = getPage();
	showPage(initialPage);
	initAnimations(initialPage);
	replayAnimations(initialPage);
	if (initialPage === ".page-home") {
		homeTitleAnimation();
	}
		
}

/* ==============================
   BURGER MENU
============================== */

function burgerMenu() {
	const button = document.querySelector(".burger-button");
	const menu = document.querySelector(".burger-mobile");
	const links = menu?.querySelectorAll(".burger-link-el");

	if (!button || !menu) return;

	links?.forEach((link, index) => {
		link.style.setProperty(
			"--stagger-delay",
			`${0.2 + index * 0.08}s`
		);
	});

	button.addEventListener("click", () => {
		if (menu.classList.contains("is-open")) {
			menu.classList.add("is-closing");
			menu.classList.remove("is-open");
			button.classList.remove("is-open");
			document.body.classList.remove("menu-open");

			setTimeout(() => {
				if (!menu.classList.contains("is-open")) {
					menu.classList.remove("is-closing");
					menu.style.visibility = "hidden";
				}
			}, 900);
		} else {
			menu.style.visibility = "visible";
			menu.classList.remove("is-closing");
			menu.classList.add("is-open");
			button.classList.add("is-open");
			document.body.classList.add("menu-open");
		}
	});
}

/* ==============================
   PROJECTS
============================== */

function cover(project) {
    if (project.cover) return `<img class="project-card-image art-${project.id}" src="/${project.cover}" alt="${project.title} project artwork">`;
    return `<span class="type-cover art-${project.id}">${project.title}</span>`;
}

// Extend the poster's outermost rows into the extra height of the thumbnail.
function cardBackdrop(project) {
    if (!project.cover.endsWith(".jpg")) return "";
    return `style="--poster: url('/${project.cover}')"`;
}

function renderProjects() {
	const projectGrid = document.querySelector(".work-grid");
	const homeWorkGrid = document.querySelector(".home-work-grid");
	const projects = appData.projects;

	if (homeWorkGrid) {
		projects.slice(0, 2).forEach((project, index) => {
			homeWorkGrid.insertAdjacentHTML("beforeend", `
				<a class="project-card anchor" href="/project?id=${project.id}">
					<div class="project-card-box" ${cardBackdrop(project)}>
						${cover(project)}
					</div>

					<p class="project-card-title-box">
						<span class="project-card-title-number">${String(index + 1).padStart(2, "0")}</span>
						<span class="project-card-title">${project.title}</span>
						<img class="project-card-arrow" src="/assets/icons/arrow-right.svg" alt="">
					</p>
				</a>
			`);
		});
	}

	if (projectGrid) {
		projects.forEach((project, index) => {
			projectGrid.insertAdjacentHTML("beforeend", `
				<article class="work-item">
				<a class="project-card anchor" href="/project?id=${project.id}">
					<div class="project-card-box" ${cardBackdrop(project)}>
						${cover(project)}
					</div>

					<p class="project-card-title-box">
						<span class="project-card-title-number">${String(index + 1).padStart(2, "0")}</span>
						<span class="project-card-title">${project.title}</span>
						<img class="project-card-arrow" src="/assets/icons/arrow-right.svg" alt="">
					</p>
				</a>
				<div class="work-info">
					<p>${project.overview}</p>
					<ul>${project.highlights.map((item) => `<li>${item}</li>`).join("")}</ul>
					<p class="work-stack">${project.stack}</p>
				</div>
				</article>
			`);
		});
	}
}

function renderProjectPages() {
	const page = document.querySelector(".page-project");

	if (!page) return;

	page.innerHTML = "";

	const orderedProjects = appData.projects;

	orderedProjects.forEach((data, index) => {
		const project = document.createElement("section");

		project.className = "project";
		project.dataset.projectId = data.id;
		project.style.display = "none";

		project.innerHTML = `
			<div class="project-infos scroll-in-group">
				<p class="project-number text-box">
					<span class="scroll-in">${String(index + 1).padStart(2, "0")}</span>
				</p>

				<div class="project-infos-box">
					<h1 class="project-title text-box">
						<span class="scroll-in">${data.title}</span>
					</h1>

					<div class="project-desc-box">
						<p class="project-date text-box">
							<span class="scroll-in">[ Project ]</span>
                        </p>
                        <div class="project-details">
                            <p>${data.category}</p><p>${data.summary}</p>
                            <a class="under" href="${data.repo}">GitHub repository&nbsp;<img class="external-arrow" src="/assets/icons/arrow-up.svg" alt=""></a>
                            ${data.live ? `<a class="under" href="${data.live.href}">${data.live.label}&nbsp;<img class="external-arrow" src="/assets/icons/arrow-up.svg" alt=""></a>` : ""}
                            ${data.video ? `<a class="under" href="${data.video}">Watch demo&nbsp;<img class="external-arrow" src="/assets/icons/arrow-up.svg" alt=""></a>` : ""}
                        </div>
                    </div>
				</div>

				${createNextProject(orderedProjects, data)}
			</div>

			<div class="project-image-box el-in">
				${cover(data)}
                <div class="study"><h2>Built with</h2><p>${data.stack}</p>
                ${data.sections.map(section => `<h2>${section.title}</h2><p>${section.text}</p>`).join("")}</div>
			</div>
		`;

		const nextProject = project.querySelector(".project-infos > .cta");
		const imageBox = project.querySelector(".project-image-box");

		if (
			window.matchMedia("(max-width: 768px)").matches &&
			nextProject &&
			imageBox
		) {
			nextProject.classList.add(
				"scroll-in-group",
				"next-project-mobile"
			);

			imageBox.after(nextProject);
		}

		page.appendChild(project);
	});
}

function createLines(lines) {
	return lines.map((line) => `
		<span class="text-box">
			<span class="scroll-in">${line}</span>
		</span>
	`).join("");
}

function createNextProject(projects, currentProject) {
	const currentIndex = projects.findIndex(
		(project) => project.id === currentProject.id
	);

	const nextIndex = (currentIndex + 1) % projects.length;
	const nextProject = projects[nextIndex];

	return `
		<a class="cta text-box anchor" href="/project?id=${nextProject.id}">
			<div class="scroll-in">
				<div class="cta-text">
					<img class="cta-icon" src="/assets/icons/arrow-right.svg" alt="">
					<span class="link-line">Next project</span>
				</div>
			</div>
		</a>
	`;
}

/* ==============================
   INITIALISATION
============================== */

function initAnimations(pageSelector = null) {
	const scope = pageSelector
		? document.querySelector(pageSelector)
		: document;

	if (!scope) return;

	stagger(".nav-in", 0.05);

	if (pageSelector === ".page-home") {
		stagger(".home-title-letter", 0.05, 0.2, scope);
		stagger(".text-in", 0.08, 0.4, scope);
	}

	if (pageSelector === ".page-work") {
		stagger(".text-in", 0.08, 0, scope);
	}


	if (pageSelector === ".page-about") {
		stagger(".text-in", 0.08, 0, scope);
		aboutPhotoScale();
	}

	scrollIn(
		pageSelector === ".page-project" ? 0.05 :
		0.1
	);
}

loader().then(() => {
	setTimeout(() => {
		pageTransition();

		if (window.matchMedia("(max-width: 768px)").matches) {
			burgerMenu();
		}
	}, 1000);
});