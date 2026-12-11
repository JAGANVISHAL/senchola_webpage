import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import blogPosts from '../data/blogPosts.json';
import { fetchAllBlogs } from '../services/apiClient';

export default function BlogListPage() {
  const [posts, setPosts] = useState(blogPosts);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let active = true;
    fetchAllBlogs()
      .then((remote) => {
        if (active && Array.isArray(remote) && remote.length > 0) {
          setPosts(remote);
        }
      })
      .catch(() => {
        // Fallback dataset already loaded
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = filter === 'All' ? posts : posts.filter((p) => p.kind === filter);

  return (
    <div className="sen-page">
      <SeoHead
        title="Blog & Case Studies | Senchola Technology Solutions"
        description="Explore engineering articles, software outsourcing guides, and real-world case studies from Senchola Technology Solutions."
        canonicalPath="/blog"
      />

      <section className="sen-page-banner">
        <div className="sen-container">
          <nav className="sen-breadcrumbs">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Blog &amp; Case Studies</span>
          </nav>
          <h1>Blog &amp; Case Studies</h1>
          <p>Engineering perspectives, software outsourcing best practices, and real product delivery stories.</p>
        </div>
      </section>

      <section className="sen-section">
        <div className="sen-container">
          <div className="sen-filter-bar" role="group" aria-label="Filter articles" data-reveal>
            {['All', 'Blog', 'Case Study'].map((kind) => (
              <button
                key={kind}
                type="button"
                className={`sen-chip ${filter === kind ? 'is-active' : ''}`}
                onClick={() => setFilter(kind)}
              >
                {kind}
              </button>
            ))}
          </div>

          <div className="sen-blog-grid">
            {filtered.map((post, idx) => (
              <article
                key={post.slug}
                className="sen-blog-card"
                data-reveal
                data-reveal-dir={idx % 3 === 0 ? 'left' : idx % 3 === 1 ? 'up' : 'right'}
              >
                <Link to={`/blog/${post.slug}`} className="sen-blog-thumb sen-blog-thumb-link">
                  <img src={post.featuredImage} alt={post.title} loading="lazy" />
                  <span className="sen-blog-badge">{post.kind}</span>
                </Link>
                <div className="sen-blog-body">
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <Link to={`/blog/${post.slug}`} className="sen-know-more">
                    Read {post.kind} →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
