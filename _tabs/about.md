---
# The About page — powered by Chirpy's 'page' layout.
# Icon from https://fontawesome.com/
icon: fas fa-info-circle
order: 4
---

![Adam Buxton]({{ site.avatar }}){: width="160" .rounded-circle }

<p>
<strong><code>Digital</code></strong> ~ Involving or relating to the use of computer technology. Such as 'the digital revolution'. <a href='https://en.oxforddictionaries.com/definition/digital'>Oxford Eng.</a>
</p>
<p>
<strong><code>Adept</code></strong> ~ Very skilled or proficient at something. 'she is adept at cutting through red tape', or 'an adept negotiator'. <a href='https://en.oxforddictionaries.com/definition/adept'>Oxford Eng.</a>
</p>

<p>
A keen <strong>technologist</strong>, passionate about new technology, DevOps practices and a balanced approach to Agile development, configuration management and operations in a world where no single system has a single authoritative owner, standard or approach.<br />

Fortunate enough to travel the world through work and discuss these subjects and more over Coffee and code.

See my <a href="https://github.com/abuxton">GitHub profile</a> for more, or browse <a href="https://github.com/abuxton/abuxton.github.io">the source for this blog</a>.
</p>

```sql

use test
db.createUser(
  {
    user: "Adam Buxton",
    pwd:  passwordPrompt("How do you like your coffee"),   // or cleartext password
    roles: [ 
             { role: "readWrite", db: "abcdevelopment.co.uk" }
             { role: "readWrite", db: "blog" }
            ]
  }
)
```
