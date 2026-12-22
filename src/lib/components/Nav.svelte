<script lang="ts">
	let open = $state(false);
</script>

<header class="nav">
	<nav class="nav-inner">
		<a class="logo" href="#mapWrapper">1976 Death Map</a>
		<ul class="nav-links">
			<li><a href="#mapWrapper">Map</a></li>
			<li><a href="#tableWrapper">List</a></li>
		</ul>
		<button
			class="nav-toggle"
			onclick={() => (open = !open)}
			aria-label="Toggle menu"
			aria-expanded={open}
		>
			<span></span><span></span><span></span>
		</button>
	</nav>
	{#if open}
		<ul class="nav-mobile">
			<li><a href="#mapWrapper" onclick={() => (open = false)}>Map</a></li>
			<li><a href="#tableWrapper" onclick={() => (open = false)}>List</a></li>
		</ul>
	{/if}
</header>

<style>
	.nav {
		position: sticky;
		top: 0;
		z-index: 1000;
		background: #2191f2;
		color: #fff;
		box-shadow: 0 0 3px 1px #888888;
	}
	.nav-inner {
		max-width: 1200px;
		margin: 0 auto;
		padding: 0 16px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 56px;
	}
	.logo {
		color: #fff;
		font-size: 1.25rem;
		font-weight: 700;
		text-decoration: none;
	}
	.nav-links {
		display: flex;
		gap: 24px;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.nav-links a,
	.nav-mobile a {
		color: #fff;
		text-decoration: none;
		font-weight: 700;
	}
	.nav-links a:hover,
	.nav-mobile a:hover {
		text-decoration: underline;
	}
	.nav-toggle {
		display: none;
		flex-direction: column;
		gap: 4px;
		background: none;
		border: 0;
		padding: 8px;
		cursor: pointer;
	}
	.nav-toggle span {
		display: block;
		width: 20px;
		height: 2px;
		background: #fff;
	}
	.nav-mobile {
		list-style: none;
		margin: 0;
		padding: 8px 16px 16px;
		display: flex;
		flex-direction: column;
		gap: 12px;
		border-top: 1px solid rgba(255, 255, 255, 0.3);
	}
	@media (max-width: 768px) {
		.nav-links {
			display: none;
		}
		.nav-toggle {
			display: flex;
		}
	}
</style>
