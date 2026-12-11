import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import ConsultationForm from '../components/ConsultationForm';
import blogPosts from '../data/blogPosts.json';
import { fetchBlogBySlug } from '../services/apiClient';

export default function BlogDetailPage() {
  const { slug } = useParams();
  const localPost = blogPosts.find((p) => p.slug === slug) || null;
  const [post, setPost] = useState(localPost);

  useEffect(() => {
    setPost(localPost);
    if (!slug) return undefined;
    let active = true;
    fetchBlogBySlug(slug)
      .then((remote) => {
        if (active && remote && remote.slug === slug) {
          setPost(remote);
        }
      })
      .catch(() => {
        // Local dataset fallback already loaded
      });
    return () => {
      active = false;
    };
  }, [slug, localPost]);

  if (!post) {
    return (
      <section className="sen-section">
        <div className="sen-container">
          <h1>Article Not Found</h1>
          <Link to="/blog" className="sen-btn sen-btn-primary">
            Back to Blog &amp; Case Studies
          </Link>
        </div>
      </section>
    );
  }

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.seoDescription,
    datePublished: post.date,
    author: { '@type': 'Organization', name: 'Senchola Technology Solutions' },
  };

  return (
    <div className="sen-page">
      <SeoHead
        title={`${post.title} | Senchola Technology Solutions`}
        description={post.seoDescription}
        canonicalPath={`/blog/${post.slug}`}
        ogType="article"
        schemaData={articleSchema}
      />

      <section className="sen-page-banner">
        <div className="sen-container">
          <nav className="sen-breadcrumbs">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/blog">Blog &amp; Case Studies</Link>
            <span>/</span>
            <span>{post.kind}</span>
          </nav>
          <h1>{post.title}</h1>
          <p>{post.kind} · Published {post.date?.slice(0, 10)}</p>
        </div>
      </section>

      <section className="sen-section">
        <div className="sen-container">
          <div className="sen-prose">
          {post.featuredImage && (
            <img
              src={post.featuredImage}
              alt={post.title}
              data-reveal
              data-reveal-dir="up"
              style={{ width: '100%', maxHeight: 420, objectFit: 'cover', borderRadius: 12, marginBottom: 28 }}
            />
          )}
          <div className="sen-article-body" data-reveal>
            {post.content.split('\n\n').map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
          <div style={{ marginTop: 32 }} data-reveal>
            <Link to="/blog" className="sen-btn sen-btn-secondary">
              ← Back to All Articles
            </Link>
          </div>
          </div>
        </div>
      </section>

      <ConsultationForm />
    </div>
  );
}
